const hre = require("hardhat");

async function main() {
  console.log("Deploying WeatherOracle...");

  const WeatherOracle = await hre.ethers.getContractFactory("WeatherOracle");
  const weatherOracle = await WeatherOracle.deploy();
  
  await weatherOracle.deployed();

  console.log("WeatherOracle deployed to:", weatherOracle.address);

  // Save deployment address for later use
  const fs = require("fs");
  const deploymentConfig = {
    oracle: weatherOracle.address,
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync(
    "./deployment.json",
    JSON.stringify(deploymentConfig, null, 2)
  );

  console.log("Deployment config saved to ./deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
