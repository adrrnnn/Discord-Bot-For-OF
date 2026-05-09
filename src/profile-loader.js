import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveProfilesPath() {
  const primary = path.join(__dirname, '../config/profiles.json');
  const example = path.join(__dirname, '../config/profiles.example.json');
  if (fs.existsSync(primary)) return primary;
  if (fs.existsSync(example)) return example;
  return primary;
}

export class ProfileLoader {
  constructor() {
    this.profiles = this.loadProfiles();
    this.activeProfile = this.getActiveProfile();
  }

  loadProfiles() {
    try {
      const profilesPath = resolveProfilesPath();
      if (fs.existsSync(profilesPath)) {
        const data = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
        return data.profiles || [];
      }
      return [];
    } catch (e) {
      logger.warn('Failed to load profiles: ' + e.message);
      return [];
    }
  }

  getActiveProfile() {
    try {
      const profilesPath = resolveProfilesPath();
      if (fs.existsSync(profilesPath)) {
        const data = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
        const activeId = data.activeProfileId;
        
        if (activeId) {
          const profile = data.profiles.find(p => p.id === activeId);
          if (profile) {
            logger.info(`Active profile: ${profile.name} (${profile.age}, ${profile.location})`);
            return profile;
          }
        }
        
        // Fallback to first profile if no active profile set
        if (data.profiles.length > 0) {
          logger.info(`No active profile set, using first: ${data.profiles[0].name}`);
          return data.profiles[0];
        }
      }
      return null;
    } catch (e) {
      logger.warn('Failed to get active profile: ' + e.message);
      return null;
    }
  }

  getProfileData(field) {
    if (!this.activeProfile) {
      return null;
    }
    return this.activeProfile[field] || null;
  }

  getName() {
    return this.getProfileData('name');
  }

  getAge() {
    return this.getProfileData('age');
  }

  getLocation() {
    return this.getProfileData('location');
  }

  getRace() {
    return this.getProfileData('race');
  }

  refresh() {
    this.profiles = this.loadProfiles();
    this.activeProfile = this.getActiveProfile();
  }
}
