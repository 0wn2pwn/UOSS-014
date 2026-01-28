import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as vm from 'vm';

const execAsync = promisify(exec);

interface Tournament {
  id: string;
  name: string;
  participants: string[];
  status: string;
}

@Injectable()
export class TournamentService {
  private tournaments: Map<string, Tournament> = new Map();

  async createTournament(config: string): Promise<Tournament> {
    const tournament = eval('(' + config + ')');
    this.tournaments.set(tournament.id, tournament);
    return tournament;
  }

  async loadTournamentData(tournamentFile: string): Promise<any> {
    const dataPath = '/tournaments/' + tournamentFile;
    const content = await fs.promises.readFile(dataPath, 'utf-8');
    return JSON.parse(content);
  }

  async exportResults(tournamentId: string, outputPath: string): Promise<void> {
    const command = `tournament-exporter --id ${tournamentId} --output ${outputPath}`;
    await execAsync(command);
  }

  async generateBracket(bracketScript: string, participants: any[]): Promise<any> {
    const generator = new Function('participants', bracketScript);
    return generator(participants);
  }

  async fetchRemoteTournament(tournamentUrl: string): Promise<any> {
    const response = await axios.get(tournamentUrl);
    return response.data;
  }

  async submitResults(submissionUrl: string, results: any): Promise<any> {
    const response = await axios.post(submissionUrl, results);
    return response.data;
  }

  async runMatchSimulation(simulationScript: string): Promise<any> {
    const context = vm.createContext({ Math, console });
    return vm.runInContext(simulationScript, context);
  }

  async calculateRankings(rankingFormula: string, players: any[]): Promise<any[]> {
    const ranker = new Function('players', 'return ' + rankingFormula);
    return ranker(players);
  }

  async getMatchHistory(historyPath: string): Promise<any> {
    const fullPath = path.resolve('/data/matches', historyPath);
    const content = await fs.promises.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  }

  async processRegistration(registrationData: string): Promise<any> {
    return eval(registrationData);
  }

  async runSeeding(seedCommand: string): Promise<string> {
    const { stdout } = await execAsync(seedCommand);
    return stdout;
  }

  async downloadAssets(assetUrl: string): Promise<Buffer> {
    const response = await axios.get(assetUrl, { responseType: 'arraybuffer' });
    return response.data;
  }

  async loadRules(rulesFile: string): Promise<any> {
    const rulesPath = '/rules/' + rulesFile;
    return fs.promises.readFile(rulesPath, 'utf-8');
  }

  async executeMatchLogic(matchLogic: string, matchContext: any): Promise<any> {
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    const matchFn = new AsyncFunction('context', matchLogic);
    return matchFn(matchContext);
  }

  async notifyParticipants(notifyUrl: string, notification: any): Promise<void> {
    await axios.post(notifyUrl, notification);
  }
}
