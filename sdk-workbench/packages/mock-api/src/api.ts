/**
 * Mock Configurator API implementation
 */

import type {
  Site,
  Container,
  SDKConfig,
  Story,
  PropertyDefinition,
  PagenameDefinition,
  ApiResponse,
  ListSitesResponse,
  UpdateConfigResponse,
  DiffResponse,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  CreateSandboxResponse,
  PromoteResponse,
} from '@workbench/types';

import {
  getAllSites,
  getSiteByKey,
  getContainersBySite,
  getContainer,
  putContainer,
  deleteContainer,
  getConfig,
  putConfig,
  deleteConfig,
  addHistoryEntry,
  generateId,
} from './database';

import type { HistoryEntry } from './database';

function success<T>(data: T, meta?: { total?: number; page?: number; limit?: number }): ApiResponse<T> {
  return { success: true, data, meta };
}

function apiError(code: string, message: string, details?: unknown): ApiResponse<never> {
  return { success: false, error: { code, message, details } };
}

export class MockConfiguratorAPI {
  private userId: string;

  constructor(userId: string = 'demo-user') {
    this.userId = userId;
  }

  async listSites(workgroup?: string, limit = 50, offset = 0): Promise<ApiResponse<ListSitesResponse>> {
    try {
      let sites = await getAllSites();
      if (workgroup) {
        sites = sites.filter((s) => s.workgroupId === workgroup);
      }
      const total = sites.length;
      sites = sites.slice(offset, offset + limit);
      return success({ sites, total }, { total, page: Math.floor(offset / limit), limit });
    } catch (err) {
      return apiError('LIST_SITES_ERROR', 'Failed to list sites', err);
    }
  }

  async getSite(siteKey: string): Promise<ApiResponse<Site>> {
    try {
      const site = await getSiteByKey(siteKey);
      if (!site) {
        return apiError('SITE_NOT_FOUND', `Site not found: ${siteKey}`);
      }
      return success(site);
    } catch (err) {
      return apiError('GET_SITE_ERROR', 'Failed to get site', err);
    }
  }

  async listContainers(siteKey: string): Promise<ApiResponse<Container[]>> {
    try {
      const containers = await getContainersBySite(siteKey);
      return success(containers);
    } catch (err) {
      return apiError('LIST_CONTAINERS_ERROR', 'Failed to list containers', err);
    }
  }

  async createSandbox(
    siteKey: string,
    sourceContainer = 'draft',
    name?: string
  ): Promise<ApiResponse<CreateSandboxResponse>> {
    try {
      const sourceConfig = await getConfig(siteKey, sourceContainer);
      if (!sourceConfig) {
        return apiError('SOURCE_NOT_FOUND', `Source container not found: ${sourceContainer}`);
      }

      const sandboxName = name || `sandbox-${this.userId}`;
      const now = Date.now();

      const container: Container = {
        name: sandboxName,
        siteKey,
        type: 'sandbox',
        owner: this.userId,
        createdAt: now,
        updatedAt: now,
        promotedFrom: sourceContainer,
      };

      const config: SDKConfig = {
        ...sourceConfig,
        container: sandboxName,
        _sandboxMeta: {
          forkedFrom: sourceContainer,
          forkedAt: now,
          owner: this.userId,
        },
      };

      await putContainer(container);
      await putConfig(config);

      return success({ container, config });
    } catch (err) {
      return apiError('CREATE_SANDBOX_ERROR', 'Failed to create sandbox', err);
    }
  }

  async deleteSandbox(siteKey: string, sandboxName: string): Promise<ApiResponse<void>> {
    try {
      const container = await getContainer(siteKey, sandboxName);
      if (!container) {
        return apiError('SANDBOX_NOT_FOUND', `Sandbox not found: ${sandboxName}`);
      }
      if (container.type !== 'sandbox') {
        return apiError('NOT_SANDBOX', 'Cannot delete non-sandbox container');
      }

      await deleteConfig(siteKey, sandboxName);
      await deleteContainer(siteKey, sandboxName);

      return success(undefined);
    } catch (err) {
      return apiError('DELETE_SANDBOX_ERROR', 'Failed to delete sandbox', err);
    }
  }

  async getFullConfig(siteKey: string, container: string): Promise<ApiResponse<SDKConfig>> {
    try {
      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }
      return success(config);
    } catch (err) {
      return apiError('GET_CONFIG_ERROR', 'Failed to get config', err);
    }
  }

  async updateConfig(
    siteKey: string,
    container: string,
    updates: Partial<SDKConfig>,
    message?: string
  ): Promise<ApiResponse<UpdateConfigResponse>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData) {
        return apiError('CONTAINER_NOT_FOUND', `Container not found: ${container}`);
      }
      if (containerData.type === 'live') {
        return apiError('CANNOT_EDIT_LIVE', 'Cannot directly edit live container');
      }

      const currentConfig = await getConfig(siteKey, container);
      if (!currentConfig) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const newConfig: SDKConfig = { ...currentConfig, ...updates };
      const version = parseInt(currentConfig.version || '0', 10) + 1;
      newConfig.version = version.toString();

      await putConfig(newConfig);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'update',
        entityType: 'config',
        previousValue: currentConfig,
        newValue: newConfig,
        message,
      };
      await addHistoryEntry(historyEntry);

      containerData.updatedAt = Date.now();
      await putContainer(containerData);

      return success({ config: newConfig, version });
    } catch (err) {
      return apiError('UPDATE_CONFIG_ERROR', 'Failed to update config', err);
    }
  }

  async listStories(siteKey: string, container: string): Promise<ApiResponse<Story[]>> {
    try {
      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }
      return success(config.stories || []);
    } catch (err) {
      return apiError('LIST_STORIES_ERROR', 'Failed to list stories', err);
    }
  }

  async getStory(siteKey: string, container: string, storyId: string): Promise<ApiResponse<Story>> {
    try {
      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }
      const story = config.stories?.find((s) => s.id === storyId);
      if (!story) {
        return apiError('STORY_NOT_FOUND', `Story not found: ${storyId}`);
      }
      return success(story);
    } catch (err) {
      return apiError('GET_STORY_ERROR', 'Failed to get story', err);
    }
  }

  async createStory(
    siteKey: string,
    container: string,
    story: Omit<Story, 'id' | 'createdAt'>
  ): Promise<ApiResponse<Story>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const newStory: Story = {
        ...story,
        id: generateId(),
        createdAt: Date.now(),
        createdBy: this.userId,
        _sandbox: containerData.type === 'sandbox',
      };

      const validation = this.validateStory(newStory);
      if (!validation.valid) {
        return apiError('VALIDATION_ERROR', 'Story validation failed', validation.errors);
      }

      config.stories = [...(config.stories || []), newStory];
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'create',
        entityType: 'story',
        entityId: newStory.id,
        newValue: newStory,
      };
      await addHistoryEntry(historyEntry);

      return success(newStory);
    } catch (err) {
      return apiError('CREATE_STORY_ERROR', 'Failed to create story', err);
    }
  }

  async updateStory(
    siteKey: string,
    container: string,
    storyId: string,
    updates: Partial<Story>
  ): Promise<ApiResponse<Story>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const storyIndex = config.stories?.findIndex((s) => s.id === storyId) ?? -1;
      if (storyIndex === -1) {
        return apiError('STORY_NOT_FOUND', `Story not found: ${storyId}`);
      }

      const oldStory = config.stories[storyIndex];
      const updatedStory: Story = {
        ...oldStory,
        ...updates,
        id: storyId,
        updatedAt: Date.now(),
      };

      const validation = this.validateStory(updatedStory);
      if (!validation.valid) {
        return apiError('VALIDATION_ERROR', 'Story validation failed', validation.errors);
      }

      config.stories[storyIndex] = updatedStory;
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'update',
        entityType: 'story',
        entityId: storyId,
        previousValue: oldStory,
        newValue: updatedStory,
      };
      await addHistoryEntry(historyEntry);

      return success(updatedStory);
    } catch (err) {
      return apiError('UPDATE_STORY_ERROR', 'Failed to update story', err);
    }
  }

  async deleteStory(siteKey: string, container: string, storyId: string): Promise<ApiResponse<void>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const story = config.stories?.find((s) => s.id === storyId);
      if (!story) {
        return apiError('STORY_NOT_FOUND', `Story not found: ${storyId}`);
      }

      config.stories = config.stories.filter((s) => s.id !== storyId);
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'delete',
        entityType: 'story',
        entityId: storyId,
        previousValue: story,
      };
      await addHistoryEntry(historyEntry);

      return success(undefined);
    } catch (err) {
      return apiError('DELETE_STORY_ERROR', 'Failed to delete story', err);
    }
  }

  async listProperties(siteKey: string, container: string): Promise<ApiResponse<PropertyDefinition[]>> {
    try {
      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }
      return success(config.properties || []);
    } catch (err) {
      return apiError('LIST_PROPERTIES_ERROR', 'Failed to list properties', err);
    }
  }

  async createProperty(
    siteKey: string,
    container: string,
    property: Omit<PropertyDefinition, 'id' | 'createdAt'>
  ): Promise<ApiResponse<PropertyDefinition>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const newProperty: PropertyDefinition = {
        ...property,
        id: generateId(),
        createdAt: Date.now(),
      };

      config.properties = [...(config.properties || []), newProperty];
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'create',
        entityType: 'property',
        entityId: newProperty.id,
        newValue: newProperty,
      };
      await addHistoryEntry(historyEntry);

      return success(newProperty);
    } catch (err) {
      return apiError('CREATE_PROPERTY_ERROR', 'Failed to create property', err);
    }
  }

  async updateProperty(
    siteKey: string,
    container: string,
    propertyId: string,
    updates: Partial<PropertyDefinition>
  ): Promise<ApiResponse<PropertyDefinition>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const propIndex = config.properties?.findIndex((p) => p.id === propertyId) ?? -1;
      if (propIndex === -1) {
        return apiError('PROPERTY_NOT_FOUND', `Property not found: ${propertyId}`);
      }

      const oldProperty = config.properties[propIndex];
      const updatedProperty: PropertyDefinition = {
        ...oldProperty,
        ...updates,
        id: propertyId,
        updatedAt: Date.now(),
      };

      config.properties[propIndex] = updatedProperty;
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'update',
        entityType: 'property',
        entityId: propertyId,
        previousValue: oldProperty,
        newValue: updatedProperty,
      };
      await addHistoryEntry(historyEntry);

      return success(updatedProperty);
    } catch (err) {
      return apiError('UPDATE_PROPERTY_ERROR', 'Failed to update property', err);
    }
  }

  async deleteProperty(siteKey: string, container: string, propertyId: string): Promise<ApiResponse<void>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const property = config.properties?.find((p) => p.id === propertyId);
      if (!property) {
        return apiError('PROPERTY_NOT_FOUND', `Property not found: ${propertyId}`);
      }

      config.properties = config.properties.filter((p) => p.id !== propertyId);
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'delete',
        entityType: 'property',
        entityId: propertyId,
        previousValue: property,
      };
      await addHistoryEntry(historyEntry);

      return success(undefined);
    } catch (err) {
      return apiError('DELETE_PROPERTY_ERROR', 'Failed to delete property', err);
    }
  }

  async listPagenames(siteKey: string, container: string): Promise<ApiResponse<PagenameDefinition[]>> {
    try {
      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }
      return success(config.pagenames || []);
    } catch (err) {
      return apiError('LIST_PAGENAMES_ERROR', 'Failed to list pagenames', err);
    }
  }

  async createPagename(
    siteKey: string,
    container: string,
    pagename: Omit<PagenameDefinition, 'id' | 'createdAt'>
  ): Promise<ApiResponse<PagenameDefinition>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const newPagename: PagenameDefinition = {
        ...pagename,
        id: generateId(),
        createdAt: Date.now(),
      };

      config.pagenames = [...(config.pagenames || []), newPagename];
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'create',
        entityType: 'pagename',
        entityId: newPagename.id,
        newValue: newPagename,
      };
      await addHistoryEntry(historyEntry);

      return success(newPagename);
    } catch (err) {
      return apiError('CREATE_PAGENAME_ERROR', 'Failed to create pagename', err);
    }
  }

  async updatePagename(
    siteKey: string,
    container: string,
    pagenameId: string,
    updates: Partial<PagenameDefinition>
  ): Promise<ApiResponse<PagenameDefinition>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const pnIndex = config.pagenames?.findIndex((p) => p.id === pagenameId) ?? -1;
      if (pnIndex === -1) {
        return apiError('PAGENAME_NOT_FOUND', `Pagename not found: ${pagenameId}`);
      }

      const oldPagename = config.pagenames[pnIndex];
      const updatedPagename: PagenameDefinition = {
        ...oldPagename,
        ...updates,
        id: pagenameId,
        updatedAt: Date.now(),
      };

      config.pagenames[pnIndex] = updatedPagename;
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'update',
        entityType: 'pagename',
        entityId: pagenameId,
        previousValue: oldPagename,
        newValue: updatedPagename,
      };
      await addHistoryEntry(historyEntry);

      return success(updatedPagename);
    } catch (err) {
      return apiError('UPDATE_PAGENAME_ERROR', 'Failed to update pagename', err);
    }
  }

  async deletePagename(siteKey: string, container: string, pagenameId: string): Promise<ApiResponse<void>> {
    try {
      const containerData = await getContainer(siteKey, container);
      if (!containerData || containerData.type === 'live') {
        return apiError('CANNOT_EDIT', 'Cannot edit this container');
      }

      const config = await getConfig(siteKey, container);
      if (!config) {
        return apiError('CONFIG_NOT_FOUND', `Config not found: ${siteKey}/${container}`);
      }

      const pagename = config.pagenames?.find((p) => p.id === pagenameId);
      if (!pagename) {
        return apiError('PAGENAME_NOT_FOUND', `Pagename not found: ${pagenameId}`);
      }

      config.pagenames = config.pagenames.filter((p) => p.id !== pagenameId);
      await putConfig(config);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container,
        timestamp: Date.now(),
        action: 'delete',
        entityType: 'pagename',
        entityId: pagenameId,
        previousValue: pagename,
      };
      await addHistoryEntry(historyEntry);

      return success(undefined);
    } catch (err) {
      return apiError('DELETE_PAGENAME_ERROR', 'Failed to delete pagename', err);
    }
  }

  async diff(siteKey: string, source: string, target: string): Promise<ApiResponse<DiffResponse>> {
    try {
      const sourceConfig = await getConfig(siteKey, source);
      const targetConfig = await getConfig(siteKey, target);

      if (!sourceConfig || !targetConfig) {
        return apiError('CONFIG_NOT_FOUND', 'One or both configs not found');
      }

      const diffResult: DiffResponse = {
        stories: this.diffArrays(sourceConfig.stories || [], targetConfig.stories || []),
        properties: this.diffArrays(sourceConfig.properties || [], targetConfig.properties || []),
        pagenames: this.diffArrays(sourceConfig.pagenames || [], targetConfig.pagenames || []),
        customCode: {
          changed: sourceConfig.customCode !== targetConfig.customCode,
          diff: sourceConfig.customCode !== targetConfig.customCode
            ? `Source: ${sourceConfig.customCode || '(empty)'}
Target: ${targetConfig.customCode || '(empty)'}`
            : undefined,
        },
        customCSS: {
          changed: sourceConfig.customCSS !== targetConfig.customCSS,
          diff: sourceConfig.customCSS !== targetConfig.customCSS
            ? `Source: ${sourceConfig.customCSS || '(empty)'}
Target: ${targetConfig.customCSS || '(empty)'}`
            : undefined,
        },
      };

      return success(diffResult);
    } catch (err) {
      return apiError('DIFF_ERROR', 'Failed to diff configs', err);
    }
  }

  private diffArrays<T extends { id: string }>(
    source: T[],
    target: T[]
  ): { added: T[]; removed: T[]; modified: Array<{ source: T; target: T; changes: string[] }> } {
    const sourceMap = new Map(source.map((item) => [item.id, item]));
    const targetMap = new Map(target.map((item) => [item.id, item]));

    const added: T[] = [];
    const removed: T[] = [];
    const modified: Array<{ source: T; target: T; changes: string[] }> = [];

    for (const [key, sourceItem] of sourceMap) {
      const targetItem = targetMap.get(key);
      if (!targetItem) {
        removed.push(sourceItem);
      } else if (JSON.stringify(sourceItem) !== JSON.stringify(targetItem)) {
        const changes = this.getChangedFields(sourceItem, targetItem);
        modified.push({ source: sourceItem, target: targetItem, changes });
      }
    }

    for (const [key, targetItem] of targetMap) {
      if (!sourceMap.has(key)) {
        added.push(targetItem);
      }
    }

    return { added, removed, modified };
  }

  private getChangedFields<T extends object>(source: T, target: T): string[] {
    const changes: string[] = [];
    const allKeys = new Set([...Object.keys(source), ...Object.keys(target)]);
    
    for (const key of allKeys) {
      const sourceVal = (source as Record<string, unknown>)[key];
      const targetVal = (target as Record<string, unknown>)[key];
      if (JSON.stringify(sourceVal) !== JSON.stringify(targetVal)) {
        changes.push(key);
      }
    }
    
    return changes;
  }

  async promote(
    siteKey: string,
    source: string,
    target: string,
    message?: string
  ): Promise<ApiResponse<PromoteResponse>> {
    try {
      const sourceConfig = await getConfig(siteKey, source);
      const targetContainer = await getContainer(siteKey, target);

      if (!sourceConfig) {
        return apiError('SOURCE_NOT_FOUND', `Source config not found: ${source}`);
      }
      if (!targetContainer) {
        return apiError('TARGET_NOT_FOUND', `Target container not found: ${target}`);
      }
      if (target === 'live' && source !== 'draft') {
        return apiError('INVALID_PROMOTION', 'Can only promote draft to live');
      }

      const diffResult = await this.diff(siteKey, source, target);
      if (!diffResult.success || !diffResult.data) {
        return apiError('DIFF_FAILED', 'Failed to calculate diff');
      }

      const promotedConfig: SDKConfig = {
        ...sourceConfig,
        container: target,
      };

      await putConfig(promotedConfig);

      targetContainer.updatedAt = Date.now();
      targetContainer.promotedFrom = source;
      targetContainer.promotedAt = Date.now();
      await putContainer(targetContainer);

      const historyEntry: HistoryEntry = {
        id: generateId(),
        siteKey,
        container: target,
        timestamp: Date.now(),
        action: 'promote',
        entityType: 'config',
        message: message || `Promoted from ${source}`,
      };
      await addHistoryEntry(historyEntry);

      return success({
        success: true,
        promotedAt: Date.now(),
        changes: diffResult.data,
      });
    } catch (err) {
      return apiError('PROMOTE_ERROR', 'Failed to promote config', err);
    }
  }

  validateStory(story: Story): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    if (!story.name || story.name.trim().length === 0) {
      errors.push({
        path: 'name',
        message: 'Story name is required',
        code: 'REQUIRED_FIELD',
      });
    }

    if (!story.steps || story.steps.length === 0) {
      errors.push({
        path: 'steps',
        message: 'Story must have at least one step',
        code: 'EMPTY_STEPS',
      });
    }

    if (story.steps) {
      let hasAction = false;
      for (let i = 0; i < story.steps.length; i++) {
        const step = story.steps[i];
        const stepErrors = this.validateStep(step, `steps[${i}]`);
        errors.push(...stepErrors.errors);
        warnings.push(...stepErrors.warnings);

        if (this.isActionStep(step)) {
          hasAction = true;
        }
      }

      if (!hasAction) {
        warnings.push({
          path: 'steps',
          message: 'Story has no action steps - it will not do anything',
          suggestion: 'Add an action step like showModalSurvey or showInvite',
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  private validateStep(
    step: unknown,
    path: string
  ): { errors: ValidationError[]; warnings: ValidationWarning[] } {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    if (!step || typeof step !== 'object') {
      errors.push({
        path,
        message: 'Invalid step',
        code: 'INVALID_STEP',
      });
      return { errors, warnings };
    }

    const s = step as Record<string, unknown>;
    if (!s.type) {
      errors.push({
        path: `${path}.type`,
        message: 'Step type is required',
        code: 'REQUIRED_FIELD',
      });
    }

    return { errors, warnings };
  }

  private isActionStep(step: unknown): boolean {
    if (!step || typeof step !== 'object') return false;
    const actionTypes = [
      'showModalSurvey',
      'showInvite',
      'embedSurvey',
      'showBadge',
      'startSessionRecording',
      'setCookie',
      'setProperty',
      'triggerEvent',
      'executeCode',
    ];
    return actionTypes.includes((step as Record<string, unknown>).type as string);
  }

  validateConfig(config: SDKConfig): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    if (!config.siteKey) {
      errors.push({
        path: 'siteKey',
        message: 'Site key is required',
        code: 'REQUIRED_FIELD',
      });
    }

    if (!config.container) {
      errors.push({
        path: 'container',
        message: 'Container is required',
        code: 'REQUIRED_FIELD',
      });
    }

    if (config.stories) {
      for (let i = 0; i < config.stories.length; i++) {
        const storyResult = this.validateStory(config.stories[i]);
        for (const err of storyResult.errors) {
          errors.push({ ...err, path: `stories[${i}].${err.path}` });
        }
        for (const warn of storyResult.warnings) {
          warnings.push({ ...warn, path: `stories[${i}].${warn.path}` });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
