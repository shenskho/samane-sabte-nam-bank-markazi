// hooks/usePrompt.js
import { useCallback, useEffect } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";

export default function useNavigationPrompt(shouldBlock, showDialog) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();

  const handleBeforeUnload = useCallback((e) => {
    if (shouldBlock()) {
      e.preventDefault();
      e.returnValue = "";
      return "";
    }
  }, [shouldBlock]);

  useEffect(() => {
    if (!shouldBlock()) return;

    const unblock = navigate((_, { preventScrollReset, replace }) => {
      return async (tx) => {
        const result = await showDialog();
        if (result) {
          tx.retry();
        }
      };
    });

    return unblock;
  }, [navigate, shouldBlock, showDialog]);

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [handleBeforeUnload]);
}
