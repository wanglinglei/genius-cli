import chalk from "chalk";

export const logSuccess = (message: string) => {
  console.log(chalk.green(message));
};

export const logError = (message: string) => {
  console.log(chalk.red(message));
};

export const logWarning = (message: string) => {
  console.log(chalk.yellow(message));
};

export const logInfo = (message: string) => {
  console.log(chalk.blue(message));
};

export const logDefault = (message: string) => {
  console.log(chalk.white(message));
};

export const logger = {
  success: logSuccess,
  error: logError,
  warning: logWarning,
  info: logInfo,
  default: logDefault,
};
