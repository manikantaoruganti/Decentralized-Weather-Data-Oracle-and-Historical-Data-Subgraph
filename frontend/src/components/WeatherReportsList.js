import React, { useEffect, useState } from 'react';
import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import './WeatherReportsList.css';

const WEATHER_QUERY = gql`
  query GetWeatherReports {
    weatherReports(first: 100, orderBy: timestamp, orderDirection: desc) {
      id
      city
      temperature
      description
      timestamp
      requester
      blockNumber
      transactionHash
    }
  }
`;

function WeatherReportsList({ subgraphEndpoint }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      if (!subgraphEndpoint) {
        setError('Subgraph endpoint not configured');
        return;
      }

      try {
        setLoading(true);
        setError('');

        const client = new ApolloClient({
          uri: subgraphEndpoint,
          cache: new InMemoryCache(),
        });

        const { data } = await client.query({
          query: WEATHER_QUERY,
        });

        setReports(data.weatherReports || []);
      } catch (err) {
        console.error('Error fetching weather reports:', err);
        setError('Failed to fetch weather reports from subgraph');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();

    if (autoRefresh) {
      const interval = setInterval(fetchReports, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [subgraphEndpoint, autoRefresh]);

  const formatTimestamp = (timestamp) => {
    return new Date(parseInt(timestamp) * 1000).toLocaleString();
  };

  const shortenAddress = (address) => {
    if (!address) return 'Unknown';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const shortenHash = (hash) => {
    if (!hash) return '';
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  return (
    <div className="weather-reports">
      <div className="reports-header">
        <h2>Historical Weather Reports</h2>
        <div className="controls">
          <label>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh
          </label>
          <button 
            onClick={() => {
              setReports([]);
              setError('');
            }}
            className="refresh-btn"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading && <div className="loading">Loading reports...</div>}

      {!loading && reports.length === 0 ? (
        <div className="empty-state">
          <p>No weather reports found yet.</p>
          <p>Submit a weather request to get started!</p>
        </div>
      ) : (
        <div className="reports-container">
          {reports.map((report) => (
            <div key={report.id} className="report-card">
              <div className="report-header">
                <h3 className="city-name">{report.city}</h3>
                <span className="report-date">
                  {formatTimestamp(report.timestamp)}
                </span>
              </div>

              <div className="report-body">
                <div className="report-item">
                  <span className="label">Temperature:</span>
                  <span className="value">{report.temperature}°C</span>
                </div>
                <div className="report-item">
                  <span className="label">Condition:</span>
                  <span className="value">{report.description}</span>
                </div>
                <div className="report-item">
                  <span className="label">Requester:</span>
                  <span className="value monospace">
                    {shortenAddress(report.requester)}
                  </span>
                </div>
              </div>

              <div className="report-footer">
                <div className="block-info">
                  <span>Block:</span>
                  <span className="monospace">{report.blockNumber}</span>
                </div>
                <a
                  href={`https://sepolia.etherscan.io/tx/${report.transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tx-link"
                  title={report.transactionHash}
                >
                  {shortenHash(report.transactionHash)}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WeatherReportsList;
