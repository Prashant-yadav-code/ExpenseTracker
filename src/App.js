import { useState, useReducer, useEffect } from "react";
import "./App.css";

// components
import ExpenseForm from "./components/ExpenseForm/ExpenseForm";
import ExpenseInfo from "./components/ExpenseInfo/ExpenseInfo";
import ExpenseList from "./components/ExpenseList/ExpenseList";

// toast
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// firebase
import {
  doc,
  collection,
  addDoc,
  setDoc,
  onSnapshot,
  deleteDoc
} from "firebase/firestore";
import { db } from "./firebaseInit";

// reducer
const reducer = (state, action) => {
  switch(action.type)
  {
    case "GET_EXPENSES":
    return {expenses: action.payload.expenses};
    default :
    return state;
  }
  
};

function App() {
  const [state, dispatch] = useReducer(reducer, { expenses: [] });
  const [expenseToUpdate, setExpenseToUpdate] = useState(null);

  // 🔹 Get data from Firestore (Realtime)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "ExpenseTracker"),
      (snapshot) => {
        const expenses = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

        dispatch({ type: "GET_EXPENSES", payload: { expenses } });
      },
      (error) => {
        toast.error("Failed to fetch expenses");
        console.error(error);
      }
    );

    return () => unsub();
  }, []);

  // 🔹 Add expense
  const addExpense = async (expense) => {
    try {
     await addDoc(collection(db,"ExpenseTracker"),expense);

     

      toast.success("Expense added successfully");
    } catch (error) {
      toast.error("Failed to add expense");
      console.error(error);
    }
  };

  // 🔹 Delete expense (Firestore + UI)
  const deleteExpense = async (id) => {
    try {
     await deleteDoc(doc(db,"ExpenseTracker",id));

     
      toast.success("Expense deleted successfully");
    } catch (error) {
      toast.error("Failed to delete expense");
      console.error(error);
    }
  };

  // 🔹 Update expense
  const updateExpense = async (expense) => {
    try {
      await setDoc(doc(db,"ExpenseTracker",expense.id),expense);

      toast.success("Expense updated successfully");
    } catch (error) {
      toast.error("Failed to update expense");
      console.error(error);
    }
  };

  const resetExpenseToUpdate = () => {
    setExpenseToUpdate(null);
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} />
      <h2 className="mainHeading">Expense Tracker</h2>

      <div className="App">
        <ExpenseForm
          addExpense={addExpense}
          expenseToUpdate={expenseToUpdate}
          updateExpense={updateExpense}
          resetExpenseToUpdate={resetExpenseToUpdate}
        />

        <div className="expenseContainer">
          <ExpenseInfo expenses={state.expenses} />
          <ExpenseList
            expenses={state.expenses}
            deleteExpense={deleteExpense}
            changeExpenseToUpdate={setExpenseToUpdate}
          />
        </div>
      </div>
    </>
  );
}

export default App;
