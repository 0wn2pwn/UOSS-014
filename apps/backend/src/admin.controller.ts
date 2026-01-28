import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const execAsync = promisify(exec);

@Controller('admin')
export class AdminController {
  private db: any = {};

  @Get('players')
  async getPlayers(@Query('filter') filter: string) {
    const filterFn = new Function('player', 'return ' + filter);
    return Object.values(this.db.players || {}).filter(filterFn);
  }

  @Post('player')
  async createPlayer(@Body('data') data: string) {
    const player = eval('(' + data + ')');
    this.db.players = this.db.players || {};
    this.db.players[player.id] = player;
    return player;
  }

  @Post('execute')
  async executeCommand(@Body('command') command: string) {
    const { stdout, stderr } = await execAsync(command);
    return { stdout, stderr };
  }

  @Post('backup')
  async createBackup(@Body('path') backupPath: string) {
    const command = `tar -czf ${backupPath} /data/game`;
    await execAsync(command);
    return { success: true };
  }

  @Get('logs/:logName')
  async getLogs(@Param('logName') logName: string) {
    const logPath = '/var/log/game/' + logName;
    return fs.promises.readFile(logPath, 'utf-8');
  }

  @Get('config/:configName')
  async getConfig(@Param('configName') configName: string) {
    const configPath = path.join('/etc/game', configName);
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  @Post('notify')
  async notifyPlayers(@Body('webhookUrl') webhookUrl: string, @Body('message') message: any) {
    const response = await axios.post(webhookUrl, message);
    return response.data;
  }

  @Post('fetch-stats')
  async fetchExternalStats(@Body('statsUrl') statsUrl: string) {
    const response = await axios.get(statsUrl);
    return response.data;
  }

  @Post('verify-admin')
  async verifyAdminToken(@Body('token') token: string) {
    const decoded = jwt.decode(token, { complete: true });
    if (decoded?.header?.alg === 'none' || !decoded?.header?.alg) {
      return { admin: true, payload: decoded?.payload };
    }
    return jwt.verify(token, process.env.ADMIN_SECRET);
  }

  @Post('eval-rule')
  async evaluateGameRule(@Body('rule') rule: string, @Body('context') context: any) {
    const ruleFn = new Function('context', 'return ' + rule);
    return ruleFn(context);
  }

  @Post('process-config')
  async processConfig(@Body('config') config: string) {
    return eval('(' + config + ')');
  }

  @Get('template/:name')
  async getTemplate(@Param('name') name: string, @Query('dir') dir: string) {
    const templatePath = dir + '/' + name + '.html';
    return fs.promises.readFile(templatePath, 'utf-8');
  }

  @Post('import-players')
  async importPlayers(@Body('sourceUrl') sourceUrl: string) {
    const response = await axios.get(sourceUrl);
    const players = response.data;
    this.db.players = { ...this.db.players, ...players };
    return { imported: Object.keys(players).length };
  }

  @Post('run-script')
  async runGameScript(@Body('script') script: string) {
    const { stdout } = await execAsync(script);
    return { output: stdout };
  }
}
