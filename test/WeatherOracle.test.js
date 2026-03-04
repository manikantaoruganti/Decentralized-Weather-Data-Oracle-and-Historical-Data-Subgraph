const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WeatherOracle", function () {
  let weatherOracle;
  let owner;
  let addr1;

  beforeEach(async function () {
    const WeatherOracle = await ethers.getContractFactory("WeatherOracle");
    weatherOracle = await WeatherOracle.deploy();
    await weatherOracle.deployed();

    [owner, addr1] = await ethers.getSigners();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(weatherOracle.address).to.not.equal(0);
    });

    it("Should have owner set correctly", async function () {
      expect(await weatherOracle.owner()).to.equal(owner.address);
    });
  });

  describe("requestWeather", function () {
    it("Should emit WeatherRequested event", async function () {
      const city = "London";
      
      // Fund the contract with some ETH first
      await owner.sendTransaction({
        to: weatherOracle.address,
        value: ethers.utils.parseEther("1.0")
      });

      await expect(weatherOracle.requestWeather(city))
        .to.emit(weatherOracle, "WeatherRequested");
    });

    it("Should reject empty city name", async function () {
      await expect(
        weatherOracle.requestWeather("")
      ).to.be.revertedWith("City cannot be empty");
    });

    it("Should create request entry", async function () {
      const city = "Paris";
      
      await owner.sendTransaction({
        to: weatherOracle.address,
        value: ethers.utils.parseEther("1.0")
      });

      const tx = await weatherOracle.requestWeather(city);
      const receipt = await tx.wait();
      const event = receipt.events.find(e => e.event === "WeatherRequested");
      
      expect(event).to.not.be.undefined;
      const requestId = event.args.requestId;
      expect(await weatherOracle.requestExists(requestId)).to.be.true;
    });
  });

  describe("Access Control", function () {
    it("Should only allow owner to set oracle", async function () {
      const newOracle = addr1.address;
      
      await weatherOracle.setOracle(newOracle);
      
      await expect(
        weatherOracle.connect(addr1).setOracle(owner.address)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should only allow owner to withdraw LINK", async function () {
      await expect(
        weatherOracle.connect(addr1).withdrawLink()
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow owner to set fee", async function () {
      const newFee = ethers.utils.parseEther("0.5");
      await weatherOracle.setFee(newFee);
      // Fee would be verified through state if it was public
    });
  });

  describe("Data Storage", function () {
    it("Should handle multiple requests", async function () {
      const cities = ["London", "New York", "Tokyo"];
      const requestIds = [];

      await owner.sendTransaction({
        to: weatherOracle.address,
        value: ethers.utils.parseEther("2.0")
      });

      for (const city of cities) {
        const tx = await weatherOracle.requestWeather(city);
        const receipt = await tx.wait();
        const event = receipt.events.find(e => e.event === "WeatherRequested");
        requestIds.push(event.args.requestId);
      }

      for (const requestId of requestIds) {
        expect(await weatherOracle.requestExists(requestId)).to.be.true;
      }
    });
  });
});
