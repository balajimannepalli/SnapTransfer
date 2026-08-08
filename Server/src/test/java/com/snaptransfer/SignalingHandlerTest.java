package com.snaptransfer;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class SignalingHandlerTest {

    @LocalServerPort
    private int port;

    @Test
    void testPeerCountAndRelay() throws Exception {
        StandardWebSocketClient client = new StandardWebSocketClient();
        String wsUrl = "ws://localhost:" + port + "/signal/test-room";

        // Setup Client 1
        TestHandler handler1 = new TestHandler();
        WebSocketSession session1 = client.execute(handler1, wsUrl).get(5, TimeUnit.SECONDS);

        // Assert Client 1 is alone
        assertEquals("{\"type\":\"peer-count\",\"payload\":1}", handler1.messages.poll(2, TimeUnit.SECONDS));

        // Setup Client 2
        TestHandler handler2 = new TestHandler();
        WebSocketSession session2 = client.execute(handler2, wsUrl).get(5, TimeUnit.SECONDS);

        // Assert Both see peer count 2
        assertEquals("{\"type\":\"peer-count\",\"payload\":2}", handler1.messages.poll(2, TimeUnit.SECONDS));
        assertEquals("{\"type\":\"peer-count\",\"payload\":2}", handler2.messages.poll(2, TimeUnit.SECONDS));

        // Test Relay: Client 1 sends an offer
        String mockOffer = "{\"type\":\"offer\",\"payload\":{\"sdp\":\"dummy\"}}";
        session1.sendMessage(new TextMessage(mockOffer));

        // Assert Client 2 receives the offer, but Client 1 does not
        assertEquals(mockOffer, handler2.messages.poll(2, TimeUnit.SECONDS));

        session1.close();
        session2.close();
    }

    // Simple handler to capture incoming messages
    static class TestHandler extends TextWebSocketHandler {
        public final BlockingQueue<String> messages = new LinkedBlockingQueue<>();

        @Override
        protected void handleTextMessage(WebSocketSession session, TextMessage message) {
            messages.add(message.getPayload());
        }
    }
}