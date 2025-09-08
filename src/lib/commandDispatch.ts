import { TCommand } from "../types/command";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { execa } from "execa";
import { logger } from "../utils/log";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export class CommandDispatch {
  private version: string;
  private packageName: string;
  constructor() {
    const { version, packageName } = this.getPackageInfo();
    this.version = version;
    this.packageName = packageName;
  }
  /**
   * @description: 核心调度方法
   * @param {TCommand} command
   * @return {*}
   */
  async dispatch(command: TCommand) {
    switch (command) {
      case "--version":
      case "-v":
        this.dispatchCommandVersion();
        break;
      case "--update":
      case "-u":
        this.dispatchCommandUpdate();
        break;
      case "--help":
      case "-h":
        this.dispatchCommandHelp();
        break;
    }
  }

  /**
   * @description: 查看版本号
   * @return {*}
   */
  async dispatchCommandVersion() {
    const latestVersion = await this.getLatestVersion();
    logger.success(`${this.packageName} version: ${this.version}`);
    if (latestVersion !== this.version) {
      logger.warning(`${this.packageName} latest version: ${latestVersion}`);
      logger.warning(
        `Please run 'npm install -g ${this.packageName}' to update`
      );
    }
  }

  /**
   * @description: 更新版本
   * @return {*}
   */
  async dispatchCommandUpdate() {
    const latestVersion = await this.getLatestVersion();
    if (latestVersion === this.version) {
      logger.error(`${this.packageName} is already the latest version`);
    } else {
      await execa("npm", ["install", "-g", this.packageName]);
      logger.success(`${this.packageName} update to ${latestVersion}`);
    }
  }

  /**
   * @description: 查看帮助
   * @return {*}
   */
  dispatchCommandHelp() {
    logger.success(`${this.packageName} help`);
    logger.default(`Usage: ${this.packageName} [options]`);
    logger.default(`Options:`);
    logger.default(`  -v, --version    查看版本号`);
    logger.default(`  -u, --update     更新版本`);
    logger.default(`  -h, --help       查看帮助`);
  }

  /**
   * @description: 获取包信息
   * @return {*}
   */
  getPackageInfo() {
    const packageJson = fs.readJSONSync(
      path.join(__dirname, "../../package.json")
    );
    return {
      version: packageJson.version,
      packageName: packageJson.name,
    };
  }

  /**
   * @description: 获取最新版本号
   * @return {*}
   */
  async getLatestVersion() {
    const { stdout: latestVersion } = await execa("npm", [
      "view",
      this.packageName,
      "version",
    ]);
    return latestVersion;
  }
}
