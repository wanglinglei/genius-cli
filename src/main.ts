#!/usr/bin/env node

import { CommandDispatch } from "./lib/commandDispatch";
import { CoreRender } from "./lib/coreRender";
import { TCommand } from "./types";
function main() {
  const command: TCommand = process.argv[2] as TCommand;
  if (command) {
    const commandDispatch = new CommandDispatch();
    commandDispatch.dispatch(command);
  } else {
    const coreRender = new CoreRender();
    coreRender.render();
  }
}

main();
