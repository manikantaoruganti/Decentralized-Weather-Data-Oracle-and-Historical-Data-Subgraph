# Weather Oracle dApp

A decentralized weather data oracle built with Chainlink Any API, The Graph subgraph, and React frontend.

## Overview

This project demonstrates a complete Web3 dApp that:
- Uses Chainlink Any API to fetch real-world weather data
- Stores weather reports on-chain with full indexing
- Provides a Graph Protocol subgraph for efficient querying
- Offers a React frontend for user interaction
- Runs locally with Docker Compose

## Architecture

```
┌─────────────────────────────────────────────────┐
│         React Frontend (Port 3000)              │
├─────────────────────────────────────────────────┤
│  ↓                                   ↓          │
│ MetaMask                        Apollo Client   │
│  ↓                                   ↓          │
├─────────────────────────────────────────────────┤
│      WeatherOracle Smart Contract               │
│      (Deployed on Sepolia)                      │
│      - requestWeather(city)                     │
│      - fulfill(requestId, weatherData)          │
│      - getWeatherReport(requestId)              │
├─────────────────────────────────────────────────┤
│                                                 │
│  Chainlink Network                              │
│  ↓                                              │
│  Any API Job                                    │
│  ↓                                              │
│  Weather API                                    │
│                                                 │
├─────────────────────────────────────────────────┤
│         The Graph Subgraph                      │
│         (Graph Node on Port 8020)               │
│         - Indexes WeatherRequested Events       │
│         - Indexes WeatherReported Events        │
│         - GraphQL Queries (Port 8000)           │
├─────────────────────────────────────────────────┤
│      Supporting Infrastructure                  │
│      - PostgreSQL (Port 5432)                   │
│      - IPFS (Port 5001)                         │
│      - Hardhat Node (Port 8545)                 │
└─────────────────────────────────────────────────┘
```

## Tech Stack

- **Smart Contracts**: Solidity 0.8.19
- **Contract Framework**: Hardhat
- **Oracle**: Chainlink Any API
- **Indexing**: The Graph Protocol
- **Frontend**: React 18
- **Web3 Integration**: Ethers.js v6
- **GraphQL Client**: Apollo Client
- **Container**: Docker & Docker Compose

## Project Structure

```
my-weather-dapp/
├── contracts/
│   └── WeatherOracle.sol          # Main smart contract
├── scripts/
│   ├── deploy.js                  # Deployment script
│   └── request-weather.js         # Weather request script
├── test/
│   └── WeatherOracle.test.js      # Hardhat tests
├── subgraph/
│   ├── schema.graphql             # GraphQL schema
│   ├── subgraph.yaml              # Subgraph config
│   ├── abis/
│   │   └── WeatherOracle.json     # Contract ABI
│   └── src/
│       └── mappings/
│           └── weather-oracle.ts  # Event mappings
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js                 # Main React app
│       ├── components/
│       │   ├── WeatherForm.js     # Request form
│       │   └── WeatherReportsList.js  # Reports display
│       └── contracts/
│           └── WeatherOracle.json # Contract ABI
├── docker-compose.yml             # Docker services
├── hardhat.config.js              # Hardhat config
├── .env.example                   # Environment variables
├── README.md                       # This file
├── ARCHITECTURE.md                # Detailed architecture
└── SECURITY.md                    # Security considerations
```

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- MetaMask wallet

### Setup

1. **Clone and Install**
   ```bash
   git clone <repository>
   cd my-weather-dapp
   npm run install-all
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Docker Services**
   ```bash
   npm run docker-up
   ```

4. **Deploy Smart Contract**
   ```bash
   npm run deploy
   ```

5. **Request Weather Data**
   ```bash
   npm run request-weather
   ```

## Smart Contract Deployment

### Local Development (Hardhat)

```bash
# Start Hardhat node
npm run hardhat-node

# In another terminal, deploy
npm run deploy

# Output will show deployed address
```

### Sepolia Testnet

```bash
# Set your private key and RPC URL in .env
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/your_key

# Deploy to Sepolia
hardhat run scripts/deploy.js --network sepolia
```

## Smart Contract Functions

### requestWeather(city)
Request weather data for a specific city.

```solidity
bytes32 requestId = weatherOracle.requestWeather("London");
```

**Parameters:**
- `city` (string): City name to fetch weather for

**Returns:**
- `requestId` (bytes32): Unique request identifier

**Events:**
- `WeatherRequested(requestId, city, requester)`

### fulfill(requestId, weatherData)
Called by Chainlink oracle to fulfill the request with weather data.

**Internal function - Called by Chainlink Automation**

**Events:**
- `WeatherReported(requestId, city, temperature, description, timestamp)`

### getWeatherReport(requestId)
Retrieve a weather report by request ID.

```solidity
WeatherReport memory report = weatherOracle.getWeatherReport(requestId);
```

**Returns:**
```solidity
struct WeatherReport {
    string city;
    int256 temperature;
    string description;
    uint256 timestamp;
    address requester;
}
```

## Subgraph Deployment

### Deploy to Subgraph Studio

1. **Create subgraph**
   ```bash
   cd subgraph
   npm run codegen
   npm run build
   ```

2. **Deploy to Studio**
   ```bash
   graph deploy --studio yourusername/weather-oracle
   ```

### Deploy Locally

```bash
cd subgraph
npm run create-local
npm run deploy-local
```

## GraphQL Queries

### Get All Weather Reports
```graphql
{
  weatherReports(first: 10, orderBy: timestamp, orderDirection: desc) {
    id
    city
    temperature
    description
    timestamp
    requester
  }
}
```

### Get Reports for Specific City
```graphql
{
  weatherReports(
    first: 10
    where: { city: "London" }
    orderBy: timestamp
    orderDirection: desc
  ) {
    id
    city
    temperature
    description
    timestamp
  }
}
```

### Get Oracle Statistics
```graphql
{
  oracleStats(id: "oracle-stats") {
    totalRequests
    totalReports
    lastUpdated
  }
}
```

## Frontend Setup

### Development

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`

### Configuration

Update settings in the app:
1. Click the ⚙️ settings button
2. Enter your WeatherOracle contract address
3. Enter your subgraph endpoint
4. Settings are saved to localStorage

### Features

- **Wallet Connection**: Connect MetaMask wallet
- **Weather Requests**: Submit weather requests for any city
- **Transaction Tracking**: View transaction hashes and block numbers
- **Real-time Updates**: Auto-refreshing weather reports from the subgraph
- **Network Detection**: Automatic Sepolia network detection

## Testing

### Run Smart Contract Tests

```bash
npm run hardhat-test
```

Tests cover:
- Contract deployment
- Weather request submission
- Event emission
- Data storage
- Access control
- Multiple request handling

### Test Coverage

```bash
hardhat coverage
```

## Docker Services

### Running Services

```bash
# Start all services
npm run docker-up

# View logs
docker-compose logs -f

# Stop services
npm run docker-down
```

### Services

| Service | Port | Purpose |
|---------|------|---------|
| Hardhat | 8545 | Local Ethereum node |
| Graph Node | 8020 | Subgraph deployment |
| GraphQL | 8000 | GraphQL API |
| IPFS | 5001 | IPFS node |
| PostgreSQL | 5432 | Graph Node database |
| Frontend | 3000 | React application |

## Troubleshooting

### MetaMask Connection Issues

1. Make sure MetaMask is installed
2. Switch to Sepolia testnet
3. Reload the page
4. Clear browser cache if needed

### Contract Address Not Working

1. Deploy the contract: `npm run deploy`
2. Copy the address from deployment output
3. Paste in settings panel (⚙️)

### Subgraph Not Indexing

1. Verify contract address in subgraph.yaml
2. Check Graph Node logs: `docker-compose logs graph-node`
3. Wait for synchronization (may take several minutes)

### Transaction Failures

- Ensure you have testnet ETH for gas fees
- Check contract is properly configured
- Verify Chainlink setup for fulfillment

## Security Considerations

See [SECURITY.md](SECURITY.md) for detailed security analysis.

### Key Security Features

- OpenZeppelin Ownable for access control
- Chainlink recordChainlinkFulfillment for request validation
- Input validation on contract functions
- Event-driven architecture for transparency
- No hardcoded secrets in code

## Environment Variables

See `.env.example` for complete list:

```env
# Blockchain
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/key

# Chainlink
CHAINLINK_ORACLE_ADDRESS=0x6090149792bEe676651a3d8A0488AAc528CB5293
CHAINLINK_JOB_ID=ca98366cc7314957b8c012c72f05aeeb

# Frontend
REACT_APP_CONTRACT_ADDRESS=0x...
REACT_APP_SUBGRAPH_ENDPOINT=http://localhost:8000/...
```

## Examples

### Request Weather in Web3.js

```javascript
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const contract = new ethers.Contract(contractAddress, ABI, signer);

const tx = await contract.requestWeather("London");
const receipt = await tx.wait();
```

### Query Subgraph

```javascript
import { ApolloClient, InMemoryCache, gql } from '@apollo/client';

const client = new ApolloClient({
  uri: 'http://localhost:8000/subgraphs/name/yourusername/weather-oracle',
  cache: new InMemoryCache(),
});

const result = await client.query({
  query: gql`
    query {
      weatherReports(first: 10) {
        id
        city
        temperature
        timestamp
      }
    }
  `,
});
```

## Contributing

Contributions welcome! Please follow the existing code style and add tests for new features.

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check troubleshooting section
2. Review smart contract events in blockchain explorer
3. Check Graph Node logs
4. Open an issue with relevant details

## Additional Resources

- [Chainlink Documentation](https://docs.chain.link/)
- [The Graph Documentation](https://thegraph.com/docs/)
- [Hardhat Documentation](https://hardhat.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Ethers.js Documentation](https://docs.ethers.org/)
