import { useReducer } from "react";
import { CustomerSlip } from "@/components/print/print-slip";

// After a save: print dialog -> "add another?" -> either a fresh form or the saved one kept on screen.
type Step = "editing" | "printing" | "asking" | "kept";

interface FlowState {
  step: Step;
  slip: CustomerSlip | null;
  savedId?: string;
}

type Action =
  | { type: "saved"; slip: CustomerSlip; savedId?: string }
  | { type: "printClosed" }
  | { type: "askClosed" }
  | { type: "startNew" }
  | { type: "itemsChanged" };

const initial: FlowState = { step: "editing", slip: null };

const reducer = (state: FlowState, action: Action): FlowState => {
  switch (action.type) {
    case "saved":
      return { ...state, step: "printing", slip: action.slip, savedId: action.savedId };
    case "printClosed":
      return state.step === "printing" ? { ...state, step: "asking" } : state;
    case "askClosed":
      return state.step === "asking" ? { ...state, step: "kept" } : state;
    case "startNew":
      return initial;
    case "itemsChanged":
      return state.step === "kept" ? { ...state, step: "editing" } : state;
  }
};

export const useSavePrintFlow = () => {
  const [state, dispatch] = useReducer(reducer, initial);

  return {
    slip: state.slip,
    savedId: state.savedId,
    /** The items on screen are already saved, so Save stays disabled. */
    saved: state.step !== "editing",
    printOpen: state.step === "printing",
    askOpen: state.step === "asking",
    onSaved: (slip: CustomerSlip, savedId?: string) => dispatch({ type: "saved", slip, savedId }),
    onPrintOpenChange: (open: boolean) => !open && dispatch({ type: "printClosed" }),
    onAskOpenChange: (open: boolean) => !open && dispatch({ type: "askClosed" }),
    startNew: () => dispatch({ type: "startNew" }),
    onItemsChange: () => dispatch({ type: "itemsChanged" }),
  };
};
