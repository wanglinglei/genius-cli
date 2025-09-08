type TVersionCommand = "--version" | "-v";
type THelpCommand = "--help" | "-h";
type TUpdateCommand = "--update" | "-u";
type TInitCommand = "init";

type TCommand = TVersionCommand | THelpCommand | TUpdateCommand | TInitCommand;

export {
  TVersionCommand,
  THelpCommand,
  TUpdateCommand,
  TInitCommand,
  TCommand,
};
