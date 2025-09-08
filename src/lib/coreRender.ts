import { getCustomConfig } from "./getConfig";
import { TProjectConfig } from "../types";
import { DEFAULT_TEMPLATE_FOLDER, TEXT_EXTENSIONS } from "./constants";
import fs from "fs-extra";
import path from "path";
import ejs from "ejs";
import { logger } from "../utils/index";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class CoreRender {
  private config: TProjectConfig;
  private targetFolder: string = "";
  constructor() {
    this.config = null as unknown as TProjectConfig;
  }

  /**
   * @description: 核心渲染方法
   * @return {*}
   */
  async render(): Promise<void> {
    const config = await getCustomConfig();
    this.config = config;
    this.checkConfig();
    this.getTargetFolder();
    await this.copyTemplateFolder();
    await this.renderTemplate();
    logger.success(
      `Project "${this.config.projectName}" has been created successfully!`
    );
  }

  /**
   * @description: 检查配置信息
   * @return {*}
   */
  private checkConfig() {
    if (!this.config) {
      logger.error("config information not found");
      process.exit(1);
    }
  }

  /**
   * @description: 获取目标目录
   * @return {*}
   */
  private getTargetFolder() {
    this.targetFolder = path.join(process.cwd(), this.config.projectName);
  }

  /**
   * @description: 渲染模板
   * @return {Promise<void>} 返回是否成功复制
   */
  private async copyTemplateFolder(): Promise<void> {
    // 目标目录设置为当前执行命令的目录

    // 检查目标目录是否已存在
    if (await fs.pathExists(this.targetFolder)) {
      logger.error(
        `target directory "${this.config.projectName}" already exists, please choose another project name or delete the existing directory`
      );
      process.exit(1);
    }

    try {
      // 模板目录路径 - 从编译后的dist目录向上查找
      const projectRoot = path.join(__dirname, "..", "..");
      const templateFolderPath = path.join(
        projectRoot,
        DEFAULT_TEMPLATE_FOLDER
      );

      // 检查模板目录是否存在
      if (!(await fs.pathExists(templateFolderPath))) {
        logger.error(`template folder not found: ${templateFolderPath}`);
        process.exit(1);
      }

      logger.info(`creating project: ${this.config.projectName}...`);
      await fs.copy(templateFolderPath, this.targetFolder);
      logger.info(`project created successfully: ${this.targetFolder}`);
    } catch (error) {
      logger.error("create project failed");
      process.exit(1);
    }
  }

  /**
   * @description: 递归渲染模板文件
   * @param {string} dirPath - 要处理的目录路径
   * @return {Promise<void>}
   */
  private async renderTemplate(dirPath?: string): Promise<void> {
    const targetPath = dirPath || this.targetFolder;

    try {
      const items = await fs.readdir(targetPath);

      for (const item of items) {
        const itemPath = path.join(targetPath, item);
        const stats = await fs.stat(itemPath);

        if (stats.isDirectory()) {
          // 如果是目录，递归处理
          await this.renderTemplate(itemPath);
        } else if (stats.isFile()) {
          // 如果是文件，进行模板渲染
          await this.renderFile(itemPath);
        }
      }
    } catch (error) {
      logger.error(`Failed to render template in directory: ${targetPath}`);
      process.exit(1);
    }
  }

  /**
   * @description: 渲染单个文件
   * @param {string} filePath - 文件路径
   * @return {Promise<void>}
   */
  private async renderFile(filePath: string): Promise<void> {
    try {
      // 检查是否为文本文件（避免处理二进制文件）
      if (!this.isTextFile(filePath)) {
        logger.info(`Skipping binary file: ${filePath}`);
        return;
      }

      const fileContent = await fs.readFile(filePath, "utf-8");

      // 检查文件是否包含 EJS 模板语法
      if (this.hasEjsTemplate(fileContent)) {
        logger.info(`Rendering template file: ${filePath}`);
        const renderedContent = ejs.render(fileContent, {
          ...this.config,
        });
        await fs.writeFile(filePath, renderedContent);
      }
    } catch (error) {
      logger.error(`Failed to render file: ${filePath}`);
      process.exit(1);
    }
  }

  /**
   * @description: 检查是否为文本文件
   * @param {string} filePath - 文件路径
   * @return {boolean}
   */
  private isTextFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    const basename = path.basename(filePath);

    // 检查扩展名或特殊文件名
    return (
      TEXT_EXTENSIONS.includes(ext) ||
      (basename.startsWith(".") && !ext) ||
      basename === "Dockerfile" ||
      basename === "Makefile" ||
      basename === "README"
    );
  }

  /**
   * @description: 检查文件内容是否包含 EJS 模板语法
   * @param {string} content - 文件内容
   * @return {boolean}
   */
  private hasEjsTemplate(content: string): boolean {
    // 检查是否包含 EJS 标签: <% %>, <%= %>, <%- %>
    return /<%[\s\S]*?%>/.test(content);
  }
}
