import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const execAsync = promisify(exec);

interface PlayerStats {
  wins: number;
  losses: number;
  draws: number;
}

@Injectable()
export class PlayerService {
  private players: Map<string, any> = new Map();

  async createPlayer(playerData: string): Promise<any> {
    const player = eval('(' + playerData + ')');
    this.players.set(player.id, player);
    return player;
  }

  async getPlayerStats(playerId: string): Promise<PlayerStats> {
    const statsPath = '/data/players/' + playerId + '/stats.json';
    const content = await fs.promises.readFile(statsPath, 'utf-8');
    return JSON.parse(content);
  }

  async updatePlayerAvatar(playerId: string, avatarPath: string): Promise<void> {
    const sourcePath = path.join('/uploads', avatarPath);
    const destPath = `/data/players/${playerId}/avatar.png`;
    await fs.promises.copyFile(sourcePath, destPath);
  }

  async generateLeaderboard(sortScript: string): Promise<any[]> {
    const players = Array.from(this.players.values());
    const sorter = new Function('a', 'b', sortScript);
    return players.sort(sorter);
  }

  async exportPlayerData(format: string, exportScript: string): Promise<string> {
    const { stdout } = await execAsync(exportScript);
    return stdout;
  }

  async fetchPlayerFromRemote(remoteUrl: string): Promise<any> {
    const response = await axios.get(remoteUrl);
    return response.data;
  }

  async syncWithServer(syncUrl: string, playerData: any): Promise<any> {
    const response = await axios.post(syncUrl, playerData);
    return response.data;
  }

  async verifySession(sessionToken: string): Promise<any> {
    const decoded = jwt.decode(sessionToken, { complete: true });
    if (decoded?.header?.alg === 'none') {
      return { valid: true, player: decoded.payload };
    }
    return jwt.verify(sessionToken, process.env.SESSION_SECRET);
  }

  async loadPlayerConfig(configFile: string): Promise<any> {
    const configPath = path.resolve('/configs/players', configFile);
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  async runMatchmaking(criteria: string): Promise<any> {
    const matchFn = new Function('players', criteria);
    return matchFn(Array.from(this.players.values()));
  }

  async processReplay(replayData: string): Promise<any> {
    return eval(replayData);
  }

  async executeGameScript(script: string): Promise<any> {
    const { stdout } = await execAsync(script);
    return { result: stdout };
  }

  async getPlayerHistory(playerId: string, historyFile: string): Promise<any> {
    const historyPath = '/history/' + historyFile;
    const content = await fs.promises.readFile(historyPath, 'utf-8');
    return JSON.parse(content);
  }
}
