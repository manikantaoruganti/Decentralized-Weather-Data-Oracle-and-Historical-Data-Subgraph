import { BigInt, Bytes } from "@graphprotocol/graph-ts";
import {
  WeatherRequested,
  WeatherReported
} from "../generated/WeatherOracle/WeatherOracle";
import {
  WeatherReport,
  WeatherRequest,
  OracleStats
} from "../generated/schema";

const ORACLE_STATS_ID = "oracle-stats";

function getOrCreateOracleStats(): OracleStats {
  let stats = OracleStats.load(ORACLE_STATS_ID);
  if (stats == null) {
    stats = new OracleStats(ORACLE_STATS_ID);
    stats.totalRequests = BigInt.zero();
    stats.totalReports = BigInt.zero();
    stats.lastUpdated = BigInt.zero();
  }
  return stats;
}

export function handleWeatherRequested(event: WeatherRequested): void {
  let request = new WeatherRequest(event.params.requestId);
  request.city = event.params.city;
  request.requester = event.params.requester;
  request.timestamp = event.block.timestamp;
  request.blockNumber = event.block.number;
  request.transactionHash = event.transaction.hash.toHexString();
  request.save();

  let stats = getOrCreateOracleStats();
  stats.totalRequests = stats.totalRequests.plus(BigInt.fromI32(1));
  stats.lastUpdated = event.block.timestamp;
  stats.save();
}

export function handleWeatherReported(event: WeatherReported): void {
  // Use requestId as the entity ID
  let report = new WeatherReport(event.params.requestId);
  report.city = event.params.city;
  report.temperature = event.params.temperature.toI32();
  report.description = event.params.description;
  report.timestamp = BigInt.fromU64(event.params.timestamp);
  
  // Get requester from existing WeatherRequest if it exists
  let request = WeatherRequest.load(event.params.requestId);
  if (request != null) {
    report.requester = request.requester;
    request.reportId = event.params.requestId;
    request.save();
  } else {
    report.requester = Bytes.empty();
  }
  
  report.requestId = event.params.requestId;
  report.blockNumber = event.block.number;
  report.transactionHash = event.transaction.hash.toHexString();
  report.save();

  let stats = getOrCreateOracleStats();
  stats.totalReports = stats.totalReports.plus(BigInt.fromI32(1));
  stats.lastUpdated = event.block.timestamp;
  stats.save();
}
