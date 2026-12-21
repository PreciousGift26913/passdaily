/** Reminder milestones count overdue assigned reading days, never today's reading. */
export type ReminderReason = "two-days" | "seven-days" | "catch-up";
export type ReminderState = { two?:boolean; seven?:boolean; lastCatchUp?:string };
export function chooseReminder(input:{behind:number;catchUp:boolean;date:string;state:ReminderState;lastAttemptMs:number;nowMs:number}):ReminderReason|null {
  if(input.behind<=0 || input.nowMs-input.lastAttemptMs<48*60*60*1000)return null;
  if(input.behind>=7&&!input.state.seven)return "seven-days";
  if(input.behind>=2&&!input.state.two)return "two-days";
  if(input.catchUp&&input.state.lastCatchUp!==input.date)return "catch-up";
  return null;
}
export function recordReminder(state:ReminderState,reason:ReminderReason,date:string):ReminderState {
  return {
    two:state.two===true||reason==="two-days"||reason==="seven-days",
    seven:state.seven===true||reason==="seven-days",
    lastCatchUp:reason==="catch-up"?date:state.lastCatchUp||"",
  };
}
