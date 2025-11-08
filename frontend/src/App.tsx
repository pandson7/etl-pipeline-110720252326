import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'https://pe17r43i73.execute-api.us-east-1.amazonaws.com/prod';

interface Job {
  jobId: string;
  fileName: string;
  status: string;
  startTime: string;
  endTime?: string;
  outputLocation?: string;
  errorMessage?: string;
}

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.name.endsWith('.parquet')) {
      setSelectedFile(file);
      setMessage('');
    } else {
      setMessage('Please select a .parquet file');
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setMessage('');

    try {
      // Get upload URL
      const uploadResponse = await axios.post(`${API_BASE_URL}/upload`, {
        fileName: selectedFile.name
      });

      const { jobId, uploadUrl } = uploadResponse.data;

      // Upload file to S3
      await axios.put(uploadUrl, selectedFile, {
        headers: {
          'Content-Type': 'application/octet-stream'
        }
      });

      setMessage(`File uploaded successfully! Job ID: ${jobId}`);
      setSelectedFile(null);
      fetchJobs();
    } catch (error) {
      setMessage('Error uploading file');
      console.error('Upload error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerETL = async (jobId: string) => {
    try {
      await axios.post(`${API_BASE_URL}/trigger-etl`, { jobId });
      setMessage('ETL job triggered successfully');
      setTimeout(fetchJobs, 2000);
    } catch (error) {
      setMessage('Error triggering ETL job');
      console.error('ETL trigger error:', error);
    }
  };

  const handleDownload = async (jobId: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/download/${jobId}`);
      const { downloadUrl } = response.data;
      window.open(downloadUrl, '_blank');
    } catch (error) {
      setMessage('Error downloading file');
      console.error('Download error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return '#ffa500';
      case 'RUNNING': return '#007bff';
      case 'SUCCEEDED': return '#28a745';
      case 'FAILED': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ETL Pipeline Dashboard</h1>
        
        <div className="upload-section">
          <h2>Upload Parquet File</h2>
          <input
            type="file"
            accept=".parquet"
            onChange={handleFileSelect}
            disabled={loading}
          />
          <button
            onClick={handleUpload}
            disabled={!selectedFile || loading}
            className="upload-btn"
          >
            {loading ? 'Uploading...' : 'Upload File'}
          </button>
        </div>

        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <div className="jobs-section">
          <h2>ETL Jobs</h2>
          <button onClick={fetchJobs} className="refresh-btn">
            Refresh Jobs
          </button>
          
          <div className="jobs-list">
            {jobs.length === 0 ? (
              <p>No jobs found</p>
            ) : (
              jobs.map((job) => (
                <div key={job.jobId} className="job-card">
                  <div className="job-header">
                    <h3>{job.fileName}</h3>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(job.status) }}
                    >
                      {job.status}
                    </span>
                  </div>
                  
                  <div className="job-details">
                    <p><strong>Job ID:</strong> {job.jobId}</p>
                    <p><strong>Start Time:</strong> {new Date(job.startTime).toLocaleString()}</p>
                    {job.endTime && (
                      <p><strong>End Time:</strong> {new Date(job.endTime).toLocaleString()}</p>
                    )}
                    {job.errorMessage && (
                      <p className="error-message"><strong>Error:</strong> {job.errorMessage}</p>
                    )}
                  </div>

                  <div className="job-actions">
                    {job.status === 'SUBMITTED' && (
                      <button
                        onClick={() => handleTriggerETL(job.jobId)}
                        className="trigger-btn"
                      >
                        Trigger ETL
                      </button>
                    )}
                    {job.status === 'SUCCEEDED' && (
                      <button
                        onClick={() => handleDownload(job.jobId)}
                        className="download-btn"
                      >
                        Download JSON
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;
