import React, { useState } from 'react';
import { ethers } from 'ethers';
import WeatherOracleABI from '../contracts/WeatherOracle.json';
import './WeatherForm.css';

function WeatherForm({ onRequestSubmitted, contractAddress, isConnected }) {
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!city.trim()) {
      setError('Please enter a city name');
      return;
    }

    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    if (!contractAddress) {
      setError('Contract address not configured');
      return;
    }

    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const contract = new ethers.Contract(
        contractAddress,
        WeatherOracleABI.abi,
        signer
      );

      setMessage('Requesting weather data...');
      const tx = await contract.requestWeather(city);
      
      setMessage('Waiting for transaction confirmation...');
      const receipt = await tx.wait();
      
      setMessage(`Request submitted successfully! Transaction hash: ${tx.hash}`);
      
      if (onRequestSubmitted) {
        onRequestSubmitted({
          city,
          transactionHash: tx.hash,
          blockNumber: receipt.blockNumber
        });
      }

      setCity('');
    } catch (err) {
      console.error('Error requesting weather:', err);
      setError(err.message || 'Failed to request weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="weather-form">
      <h2>Request Weather Data</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="city">City Name:</label>
          <input
            id="city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g., London, New York, Tokyo"
            disabled={loading || !isConnected}
            required
          />
        </div>
        <button 
          type="submit" 
          disabled={loading || !isConnected}
          className={loading ? 'loading' : ''}
        >
          {loading ? 'Submitting...' : 'Request Weather'}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}
    </div>
  );
}

export default WeatherForm;
