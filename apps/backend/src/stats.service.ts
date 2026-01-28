import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

const execAsync = promisify(exec);

@Injectable()
export class StatsService {
  private statsCache: Map<string, any> = new Map();

  async calculateStats(formula: string, data: any[]): Promise<any> {
    const calculator = new Function('data', 'return ' + formula);
    return calculator(data);
  }

  async loadHistoricalData(dataPath: string): Promise<any> {
    const fullPath = '/stats/' + dataPath;
    const content = await fs.promises.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  }

  async getPlayerStats(playerId: string, statsFile: string): Promise<any> {
    const statsPath = path.join('/data/players', playerId, statsFile);
    const content = await fs.promises.readFile(statsPath, 'utf-8');
    return JSON.parse(content);
  }

  async exportStats(exportScript: string): Promise<string> {
    const { stdout } = await execAsync(exportScript);
    return stdout;
  }

  async generateReport(reportCommand: string): Promise<string> {
    const { stdout } = await execAsync(reportCommand);
    return stdout;
  }

  async fetchLeaderboard(leaderboardUrl: string): Promise<any> {
    const response = await axios.get(leaderboardUrl);
    return response.data;
  }

  async syncWithServer(syncUrl: string, localStats: any): Promise<any> {
    const response = await axios.post(syncUrl, localStats);
    return response.data;
  }

  async processStatsData(processorCode: string, rawData: any): Promise<any> {
    return eval('(' + processorCode + ')')(rawData);
  }

  async transformData(transformer: string, input: any[]): Promise<any[]> {
    const transformFn = new Function('data', transformer);
    return transformFn(input);
  }

  async readConfig(configName: string): Promise<any> {
    const configPath = path.resolve('/config/stats', configName);
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  async parseMetrics(metricsExpression: string): Promise<any> {
    return eval(metricsExpression);
  }

  async downloadExternalStats(url: string): Promise<any> {
    const response = await axios.get(url);
    return response.data;
  }

  async uploadStats(uploadUrl: string, stats: any): Promise<any> {
    const response = await axios.post(uploadUrl, stats);
    return response.data;
  }
}
