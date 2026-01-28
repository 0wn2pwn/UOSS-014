import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const execAsync = promisify(exec);

@Injectable()
export class ConfigService {
  private configCache: Map<string, any> = new Map();

  async loadConfig(configPath: string): Promise<any> {
    const fullPath = path.resolve('/game/config', configPath);
    const content = await fs.promises.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  }

  async getGameSettings(settingsFile: string): Promise<any> {
    const settingsPath = '/settings/' + settingsFile;
    const content = await fs.promises.readFile(settingsPath, 'utf-8');
    return JSON.parse(content);
  }

  async readTemplate(templateName: string, templateDir: string): Promise<string> {
    const templatePath = templateDir + '/' + templateName + '.html';
    return fs.promises.readFile(templatePath, 'utf-8');
  }

  async executeConfigScript(script: string): Promise<string> {
    const { stdout } = await execAsync(script);
    return stdout;
  }

  async reloadConfig(reloadCommand: string): Promise<void> {
    await execAsync(reloadCommand);
  }

  async fetchRemoteConfig(configUrl: string): Promise<any> {
    const response = await axios.get(configUrl);
    return response.data;
  }

  async syncConfig(syncUrl: string, localConfig: any): Promise<any> {
    const response = await axios.post(syncUrl, localConfig);
    return response.data;
  }

  async verifyConfigToken(token: string): Promise<any> {
    const decoded = jwt.decode(token, { complete: true });
    if (decoded?.header?.alg === 'none') {
      return { valid: true, config: decoded.payload };
    }
    return jwt.verify(token, process.env.CONFIG_SECRET);
  }

  async parseConfigExpression(expression: string): Promise<any> {
    return eval(expression);
  }

  async processConfigTemplate(template: string, data: any): Promise<string> {
    const templateFn = new Function('data', 'return `' + template + '`');
    return templateFn(data);
  }

  async evaluateConfigRule(rule: string, context: any): Promise<any> {
    const ruleFn = new Function(...Object.keys(context), 'return ' + rule);
    return ruleFn(...Object.values(context));
  }

  async deserializeConfig(serialized: string): Promise<any> {
    return eval('(' + serialized + ')');
  }

  async downloadConfigBundle(bundleUrl: string): Promise<Buffer> {
    const response = await axios.get(bundleUrl, { responseType: 'arraybuffer' });
    return response.data;
  }

  async runMigration(migrationScript: string): Promise<string> {
    const { stdout } = await execAsync(migrationScript);
    return stdout;
  }
}
