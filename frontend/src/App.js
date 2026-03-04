import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import WeatherForm from './components/WeatherForm';
import WeatherReportsList from './components/WeatherReportsList';
import './App.css';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState('');
  const [contractAddress, setContractAddress] = useState(
    localStorage.getItem('weatherOracleAddress') || ''
  );
  const [subgraphEndpoint, setSubgraphEndpoint] = useState(
    localStorage.getItem('subgraphEndpoint') || ''
  );
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const checkWallet = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          });
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            setIsConnected(true);
            const provider = new ethers.BrowserProvider(window.ethereum);
            const network = await provider.getNetwork();
            setChainId(network.chainId);
          }
        } catch (err) {
          console.error('Error checking wallet:', err);
        }
      }
    };

    checkWallet();
  }, []);

  useEffect(() => {
    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);
      } else {
        setAccount('');
        setIsConnected(false);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      setChainId(parseInt(chainIdHex, 16));
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const connectWallet = async () => {
    setError('');
    try {
      if (!window.ethereum) {
        setError('MetaMask is not installed');
        return;
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);

        const provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();
        setChainId(network.chainId);
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError('Failed to connect wallet: ' + err.message);
    }
  };

  const disconnectWallet = () => {
    setAccount('');
    setIsConnected(false);
    setError('');
  };

  const handleSettingsSave = (newContractAddress, newSubgraphEndpoint) => {
    if (newContractAddress) {
      setContractAddress(newContractAddress);
      localStorage.setItem('weatherOracleAddress', newContractAddress);
    }
    if (newSubgraphEndpoint) {
      setSubgraphEndpoint(newSubgraphEndpoint);
      localStorage.setItem('subgraphEndpoint', newSubgraphEndpoint);
    }
    setShowSettings(false);
  };

  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <h1>⛅ Weather Oracle dApp</h1>
            <p className="subtitle">Decentralized weather data with Chainlink</p>
          </div>
          <div className="header-actions">
            <button 
              className="settings-btn"
              onClick={() => setShowSettings(!showSettings)}
              title="Settings"
            >
              ⚙️
            </button>
            {isConnected ? (
              <button className="wallet-btn connected" onClick={disconnectWallet}>
                ✓ {shortenAddress(account)}
              </button>
            ) : (
              <button className="wallet-btn" onClick={connectWallet}>
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      {showSettings && (
        <div className="settings-panel">
          <SettingsPanel
            contractAddress={contractAddress}
            subgraphEndpoint={subgraphEndpoint}
            onSave={handleSettingsSave}
            onClose={() => setShowSettings(false)}
          />
        </div>
      )}

      <main className="app-main">
        {error && <div className="app-error">{error}</div>}

        <div className="info-banner">
          {!isConnected ? (
            <div className="warning">
              ⚠️ Connect your wallet to request weather data
            </div>
          ) : chainId !== 11155111 ? (
            <div className="warning">
              ⚠️ Please switch to Sepolia testnet (Chain ID: 11155111)
            </div>
          ) : (
            <div className="success">
              ✓ Connected to Sepolia testnet
            </div>
          )}
        </div>

        <WeatherForm
          contractAddress={contractAddress}
          isConnected={isConnected && chainId === 11155111}
          onRequestSubmitted={(data) => {
            console.log('Weather request submitted:', data);
          }}
        />

        <WeatherReportsList subgraphEndpoint={subgraphEndpoint} />
      </main>

      <footer className="app-footer">
        <p>
          Weather Oracle dApp • Built with Chainlink • The Graph • React
        </p>
      </footer>
    </div>
  );
}

function SettingsPanel({ contractAddress, subgraphEndpoint, onSave, onClose }) {
  const [formContractAddress, setFormContractAddress] = useState(contractAddress);
  const [formSubgraphEndpoint, setFormSubgraphEndpoint] = useState(subgraphEndpoint);
  const [savedMessage, setSavedMessage] = useState('');

  const handleSave = () => {
    onSave(formContractAddress, formSubgraphEndpoint);
    setSavedMessage('Settings saved!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  return (
    <div className="settings-modal">
      <div className="settings-content">
        <h2>Settings</h2>
        <p className="settings-desc">Configure your Oracle and Subgraph endpoints</p>

        <div className="settings-form">
          <div className="form-group">
            <label>Contract Address:</label>
            <input
              type="text"
              value={formContractAddress}
              onChange={(e) => setFormContractAddress(e.target.value)}
              placeholder="0x..."
            />
          </div>

          <div className="form-group">
            <label>Subgraph Endpoint:</label>
            <input
              type="text"
              value={formSubgraphEndpoint}
              onChange={(e) => setFormSubgraphEndpoint(e.target.value)}
              placeholder="https://api.studio.thegraph.com/query/..."
            />
          </div>

          {savedMessage && <div className="saved-message">{savedMessage}</div>}

          <div className="button-group">
            <button className="save-btn" onClick={handleSave}>
              Save Settings
            </button>
            <button className="cancel-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
