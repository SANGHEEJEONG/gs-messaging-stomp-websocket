package com.example.messagingstompwebsocket;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.util.HtmlUtils;

@Controller
@RequiredArgsConstructor
public class ChattingController {

    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat")
    public void chat(ChatMessageRequest request) {

        Role role = Role.from(request.getRole());
        MessageType type = MessageType.from(request.getType());

        ChatMessageResponse response = new ChatMessageResponse(
                HtmlUtils.htmlEscape(request.getSender()),
                HtmlUtils.htmlEscape(request.getContent())
        );

        switch (type) {
            case ALL -> messagingTemplate.convertAndSend("/topic/all", response);

            case TEAM -> {
                switch (role) {
                    case POLICE -> messagingTemplate.convertAndSend("/topic/police", response);
                    case THIEF -> messagingTemplate.convertAndSend("/topic/thief", response);
                }
            }
        }

    }
}
