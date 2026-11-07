import {
  logger,
  consoleTransport,
  fileAsyncTransport,
} from "react-native-logs";
import RNFS from "react-native-fs";
import Share from "react-native-share";

let today = new Date();
let date = today.getDate();
let month = today.getMonth() + 1;
let year = today.getFullYear();
const storePath = RNFS.DocumentDirectoryPath;
const fileName = `.Doctor.txt`;
const logDate: any = "local";
const config = {
  transport: (props: any) => {
    consoleTransport(props);
    fileAsyncTransport(props);
  },
  severity: __DEV__ ? "debug" : "error",
  transportOptions: {
    colors: `ansi`,
    FS: RNFS,
    fileName: fileName, // Create a new file every day,
    filePath: storePath,
  },
  dateFormat: logDate,
};
var log = logger.createLogger(config);
// var log:any = { info:()=>{} }

const logFileShare = () => {
  var path = storePath + `/${fileName}`;
  log.info("logFileShare: ", path);
  Share.open({
    message: "Message:",
    url: path,
  }).catch((err) => {
    log.info("app log err", err);
  });
};

export { log, logFileShare };
