const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const deploymentConfig = JSON.parse(fs.readFileSync("./deployment.json", "utf-8"));
  const oracleAddress = deploymentConfig.oracle;

  const [deployer] = await hre.ethers.getSigners();
  const WeatherOracle = await hre.ethers.getContractFactory("WeatherOracle");
  const weatherOracle = WeatherOracle.attach(oracleAddress);

  console.log("Requesting weather for London...");

  const city = "London";
  const tx = await weatherOracle.requestWeather(city);
  const receipt = await tx.wait();

  console.log("Transaction hash:", tx.hash);
  console.log("Block number:", receipt.blockNumber);

  // Extract requestId from events
  const event = receipt.events.find(e => e.event === "WeatherRequested");
  if (event) {
    console.log("Request ID:", event.args.requestId);
    console.log("City:", event.args.city);
    console.log("Requester:", event.args.requester);
  } else {
    console.log("WeatherRequested event not found in transaction receipt");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
