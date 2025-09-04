export interface PossibleTypesResultData {
  possibleTypes: {
    [key: string]: string[];
  };
}
const result: PossibleTypesResultData = {
  possibleTypes: {
    AppEvent: [
      "MessageDeleteEvent",
      "MessageEvent",
      "ThreadCreateEvent",
      "ThreadDeleteEvent"
    ]
  }
};
export default result;
