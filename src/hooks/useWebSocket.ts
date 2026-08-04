import { useEffect, useRef } from "react";
import { useMarketStore } from "../store/useMarketStore";

const getWebSocketUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
  return apiUrl.replace(/^http/, "ws") + "/api/ws";
};

export let globalSocket: WebSocket | null = null;

export const sendWebSocketMessage = (msg: any) => {
  if (globalSocket && globalSocket.readyState === WebSocket.OPEN) {
    globalSocket.send(JSON.stringify(msg));
  }
};

const useWebSocket = (url: string = getWebSocketUrl()) => {
  const updateStockPrice   = useMarketStore((state) => state.updateStockPrice);
  const refreshMarketStatus = useMarketStore((state) => state.refreshMarketStatus);
  const socketRef          = useRef<WebSocket | null>(null);
  const reconnectTimeout   = useRef<number | null>(null);

  // Refresh market status every minute so the store stays current
  useEffect(() => {
    const timer = setInterval(refreshMarketStatus, 60_000);
    return () => clearInterval(timer);
  }, [refreshMarketStatus]);

  useEffect(() => {
    const connect = () => {
      const socket = new WebSocket(url);
      socketRef.current = socket;
      globalSocket = socket;

      socket.onopen = () => {
        console.log("Connected to FastAPI WebSocket");
        window.dispatchEvent(new Event('websocket_connected'));
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          window.dispatchEvent(new CustomEvent('market_data', { detail: data }));

          if (data.T === 'q' && data.S && data.bp) {      // Alpaca Quote
            updateStockPrice(data.S, data.bp);
          } else if (data.T === 't' && data.S && data.p) { // Alpaca Trade
            updateStockPrice(data.S, data.p);
          } else if (data.T === 'b' && data.S && data.c) { // Alpaca Bar
            updateStockPrice(data.S, data.c);
          } else if (data.symbol && data.price) {          // Binance / generic
            updateStockPrice(data.symbol, data.price);
          }
        } catch (e) {
          console.error("Failed to parse websocket message", e);
        }
      };

      socket.onclose = () => {
        console.log("Disconnected from FastAPI WebSocket. Reconnecting in 3s...");
        reconnectTimeout.current = window.setTimeout(connect, 3000);
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        socket.close();
      };

      return socket;
    };

    connect();

    return () => {
      if (reconnectTimeout.current) {
        window.clearTimeout(reconnectTimeout.current);
      }
      if (socketRef.current) {
        socketRef.current.onclose = null; // Prevent reconnection on unmount
        socketRef.current.close();
        socketRef.current = null;
        if (globalSocket === socketRef.current) {
          globalSocket = null;
        }
      }
    };
  }, [url, updateStockPrice]);
};

export default useWebSocket;

