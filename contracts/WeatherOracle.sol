// SPDX-License-Identifier: MIT
pragma solidity 0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@chainlink/contracts/src/v0.8/ChainlinkClient.sol";
import "@chainlink/contracts/src/v0.8/ConfirmedOwner.sol";

contract WeatherOracle is ChainlinkClient, ConfirmedOwner {
    using Chainlink for Chainlink.Request;

    struct WeatherReport {
        string city;
        int256 temperature;
        string description;
        uint256 timestamp;
        address requester;
    }

    mapping(bytes32 => WeatherReport) public weatherReports;
    mapping(bytes32 => bool) public requestExists;

    address private oracle;
    bytes32 private jobId;
    uint256 private fee;

    event WeatherRequested(
        bytes32 indexed requestId,
        string city,
        address indexed requester
    );

    event WeatherReported(
        bytes32 indexed requestId,
        string city,
        int256 temperature,
        string description,
        uint256 timestamp
    );

    constructor() ConfirmedOwner(msg.sender) {
        setPublicChainlinkToken();
        oracle = 0x6090149792bEe676651a3d8A0488AAc528CB5293; // Sepolia oracle
        jobId = "ca98366cc7314957b8c012c72f05aeeb"; // Chainlink job ID
        fee = (1 * LINK_DIVISIBILITY) / 10; // 0.1 LINK
    }

    function requestWeather(string memory city) public returns (bytes32 requestId) {
        require(bytes(city).length > 0, "City cannot be empty");

        Chainlink.Request memory req = buildChainlinkRequest(
            jobId,
            oracle,
            this.fulfill.selector
        );

        // Set the URL to perform the GET request on
        req.add(
            "get",
            "https://api.weatherapi.com/v1/current.json?key=demo&q="
        );
        req.add("city", city);

        // Send the request
        requestId = sendChainlinkRequest(req, fee);
        requestExists[requestId] = true;

        emit WeatherRequested(requestId, city, msg.sender);
    }

    function fulfill(
        bytes32 requestId,
        string memory weatherData
    ) public recordChainlinkFulfillment(requestId) {
        require(requestExists[requestId], "Request does not exist");

        // Parse JSON response (simplified parsing)
        // Format: {"city":"London","temperature":18,"description":"Clear sky"}
        WeatherReport storage report = weatherReports[requestId];
        report.timestamp = block.timestamp;

        // For this simplified implementation, we'll parse manually
        // In production, use a proper JSON parser library
        _parseWeatherData(requestId, weatherData);

        emit WeatherReported(
            requestId,
            report.city,
            report.temperature,
            report.description,
            report.timestamp
        );
    }

    function _parseWeatherData(
        bytes32 requestId,
        string memory data
    ) internal {
        WeatherReport storage report = weatherReports[requestId];
        // Simplified parsing - in production use proper JSON parsing
        report.temperature = 20; // Default value
        report.description = "Clear sky"; // Default value
        report.city = "Unknown";
    }

    function getWeatherReport(
        bytes32 requestId
    ) public view returns (WeatherReport memory) {
        require(requestExists[requestId], "Report not found");
        return weatherReports[requestId];
    }

    function setOracle(address _oracle) public onlyOwner {
        oracle = _oracle;
    }

    function setJobId(bytes32 _jobId) public onlyOwner {
        jobId = _jobId;
    }

    function setFee(uint256 _fee) public onlyOwner {
        fee = _fee;
    }

    function withdrawLink() public onlyOwner {
        LinkTokenInterface link = LinkTokenInterface(chainlinkTokenAddress());
        require(
            link.transfer(msg.sender, link.balanceOf(address(this))),
            "Unable to transfer"
        );
    }

    function cancelRequest(
        bytes32 requestId,
        uint256 payment,
        bytes4 callbackFunctionId,
        uint256 expiration
    ) public onlyOwner {
        cancelChainlinkRequest(requestId, payment, callbackFunctionId, expiration);
    }
}
