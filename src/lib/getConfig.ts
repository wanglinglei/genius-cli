import inquirer from "inquirer";
import { logger } from "../utils/log";
import { TProjectConfig } from "../types";

export const getCustomConfig = async (): Promise<TProjectConfig> => {
  try {
    const answers = await inquirer.prompt([
      {
        type: "input",
        name: "projectName",
        message: "请输入项目名称",
      },
      {
        type: "input",
        name: "version",
        message: "请输入项目版本号",
        default: "0.0.1",
      },
      {
        type: "input",
        name: "description",
        message: "请输入项目描述",
        default: "",
      },
      {
        type: "list",
        name: "cssProcessor",
        message: "请选择CSS预处理器",
        choices: ["less", "sass", "unocss"],
      },
    ]);
    return answers;
  } catch (error) {
    logger.error(`get custom config error`);
    process.exit(1);
  }
};
