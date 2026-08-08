package com.snaptransfer;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Wire protocol: connect to ws://host/signal/{room}, then exchange
 * {"type":"offer"|"answer"|"candidate","payload":{...}} which is relayed verbatim
 * to the peer. Server broadcasts {"type":"peer-count","payload":N} on join/leave.
 * No file bytes ever reach this process; it only routes SDP/ICE.
 */
@Component
public class SignalingHandler extends TextWebSocketHandler {

    private final ObjectMapper mapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    // ponytail: in-memory state, upgrade to Redis Pub/Sub if horizontal scaling > 1 instance is needed
    private final Map<String, Map<String, WebSocketSession>> rooms = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String room = roomOf(session);
        Map<String, WebSocketSession> peers = rooms.compute(room, (k, m) -> {
            Map<String, WebSocketSession> p = m != null ? m : new ConcurrentHashMap<>();
            p.put(session.getId(), session); // atomic join: a concurrent close can't orphan this session
            return p;
        });
        broadcast(peers, new SignalMessage("peer-count", mapper.valueToTree(peers.size())));
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        try {
            SignalMessage msg = mapper.readValue(message.getPayload(), SignalMessage.class);
            relay(roomOf(session), session.getId(), msg);
        } catch (JsonProcessingException ignored) {
            // malformed message: drop it, keep the connection
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String room = roomOf(session);
        Map<String, WebSocketSession> peers = rooms.get(room);
        if (peers == null) return;
        peers.remove(session.getId());
        if (peers.isEmpty()) {
            rooms.remove(room, peers);
        } else {
            broadcast(peers, new SignalMessage("peer-count", mapper.valueToTree(peers.size())));
        }
    }

    private void relay(String room, String senderId, SignalMessage msg) {
        Map<String, WebSocketSession> peers = rooms.get(room);
        if (peers == null) return;
        peers.forEach((id, peer) -> {
            if (!id.equals(senderId)) send(peer, msg);
        });
    }

    private void broadcast(Map<String, WebSocketSession> peers, SignalMessage msg) {
        peers.forEach((id, peer) -> send(peer, msg));
    }

    private void send(WebSocketSession peer, SignalMessage msg) {
        if (!peer.isOpen()) return;
        try {
            peer.sendMessage(new TextMessage(mapper.writeValueAsString(msg)));
        } catch (Exception ignored) {
            // could not reach this peer; afterConnectionClosed handles removal
        }
    }

    private static String roomOf(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }

    record SignalMessage(String type, JsonNode payload) {
    }
}
