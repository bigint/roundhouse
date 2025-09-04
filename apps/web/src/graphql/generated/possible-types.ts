export interface PossibleTypesResultData {
  possibleTypes: {
    [key: string]: string[];
  };
}
const result: PossibleTypesResultData = {
  possibleTypes: {
    AppEvent: [
      "MessageCreateEvent",
      "MessageDeleteEvent",
      "ThreadCreateEvent",
      "ThreadDeleteEvent"
    ]
  }
};
export default result;
