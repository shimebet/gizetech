import { Link as RouterLink } from 'react-router-dom';

import {
  useEffect,
  useRef,
  useState
} from 'react';

import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

import {
  AutoAwesomeOutlined,
  ContentCopyOutlined,
  ForumOutlined,
  OpenInNewOutlined,
  DeleteOutlined,
  PersonOutlined,
  SendOutlined,
  SmartToyOutlined
} from '@mui/icons-material';

import {
  getDemoResponse,
  suggestedPrompts,
  welcomeMessage
} from './ai-assistant.data';

import type {
  ChatMessage
} from './ai-assistant.types';

const assistantDestinations = [
  { label: 'News', path: '/news' },
  { label: 'Sport', path: '/sport' },
  { label: 'Entertainment', path: '/entertainment' },
  { label: 'Digital Services', path: '/digital-services' },
  { label: 'Training', path: '/training' },
  { label: 'Promotions', path: '/promotions' },
  { label: 'Marketplace', path: '/marketplace' }
];
function createMessage(
  id: number,
  role: ChatMessage['role'],
  content: string
): ChatMessage {
  return {
    id,
    role,
    content,
    createdAt: new Date().toISOString()
  };
}

export default function AiAssistantPage() {
  const nextId = useRef(2);

  const [messages, setMessages] = useState<ChatMessage[]>(
    () => [
      createMessage(1, 'assistant', welcomeMessage)
    ]
  );

  const [input, setInput] = useState('');

  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const userMessageCount = messages.filter(
    (message) => message.role === 'user'
  ).length;

  const assistantMessageCount = messages.filter(
    (message) => message.role === 'assistant'
  ).length;

  async function copyResponse(content: string) {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard may be unavailable.
    }
  }
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }, [messages]);

  function sendMessage(value: string) {
    const content = value.trim();

    if (!content) {
      return;
    }

    const userId = nextId.current++;
    const assistantId = nextId.current++;

    const userMessage = createMessage(
      userId,
      'user',
      content
    );

    const assistantMessage = createMessage(
      assistantId,
      'assistant',
      getDemoResponse(content)
    );


    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage
    ]);

    setInput('');
  }

  function clearConversation() {
    nextId.current = 2;

    setMessages([
      createMessage(1, 'assistant', welcomeMessage)
    ]);

    setInput('');
  }

  return (
    <Stack spacing={3}>
      <Paper
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #1e3a8a, #312e81)',
          color: '#fff'
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center' }}
          >
            <AutoAwesomeOutlined sx={{ fontSize: 36 }} />

            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 800,
                fontSize: {
                  xs: '1.8rem',
                  md: '2.5rem'
                }
              }}
            >
              Gize Tech AI Assistant
            </Typography>
          </Stack>

          <Typography
            sx={{
              maxWidth: 720,
              lineHeight: 1.8,
              opacity: 0.9
            }}
          >
            Explore the Gize Tech platform through
            an interactive assistant experience.
          </Typography>

          <Chip
            label="Demonstration Mode - No AI Model Connected"
            sx={{
              alignSelf: 'flex-start',
              bgcolor: '#fff',
              color: '#1e3a8a',
              fontWeight: 700
            }}
          />
        </Stack>
      </Paper>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 3
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          This assistant currently uses predefined
          responses. It does not access external AI
          services, accounts, personal data, or live
          information. Avoid entering sensitive
          information into demonstration interfaces.
        </Typography>
      </Paper>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 2 }}
        >
          Assistant Experience Dashboard
        </Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
        >
          {[
            { label: 'Your Messages', value: userMessageCount },
            { label: 'Demo Responses', value: assistantMessageCount },
            { label: 'Total Messages', value: messages.length }
          ].map((stat) => (
            <Paper
              key={stat.label}
              variant="outlined"
              sx={{ p: 3, borderRadius: 3, flex: 1 }}
            >
              <ForumOutlined color="primary" />

              <Typography
                variant="h4"
                sx={{ fontWeight: 800 }}
              >
                {stat.value}
              </Typography>

              <Typography color="text.secondary">
                {stat.label}
              </Typography>
            </Paper>
          ))}
        </Stack>
      </Box>

      <Box component="nav" aria-label="Explore Gize Tech">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 2 }}
        >
          Explore Gize Tech
        </Typography>

        <Stack
          direction="row"
          sx={{ gap: 1, flexWrap: 'wrap' }}
        >
          {assistantDestinations.map((destination) => (
            <Chip
              key={destination.path}
              component={RouterLink}
              to={destination.path}
              label={destination.label}
              icon={<OpenInNewOutlined />}
              clickable
              variant="outlined"
              color="primary"
            />
          ))}
        </Stack>
      </Box>
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 4,
          overflow: 'hidden'
        }}
      >
        <Stack
          direction="row"
          sx={{
            p: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <SmartToyOutlined color="primary" />

            <Typography sx={{ fontWeight: 800 }}>
              Assistant Conversation
            </Typography>
          </Stack>

          <Tooltip title="Clear conversation">
            <IconButton
              aria-label="Clear conversation"
              onClick={clearConversation}
            >
              <DeleteOutlined />
            </IconButton>
          </Tooltip>
        </Stack>

        <Divider />

        <Box
          role="log"
          aria-label="Assistant conversation"
          aria-live="polite"
          sx={{
            height: { xs: 380, md: 480 },
            overflowY: 'auto',
            p: { xs: 2, md: 3 },
            bgcolor: 'background.default'
          }}
        >
          <Stack spacing={3}>
            {messages.map((message) => {
              const isUser = message.role === 'user';

              return (
                <Stack
                  key={message.id}
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: 'flex-start',
                    justifyContent: isUser
                      ? 'flex-end'
                      : 'flex-start'
                  }}
                >
                  {!isUser && (
                    <Avatar
                      sx={{ bgcolor: 'primary.main' }}
                    >
                      <SmartToyOutlined />
                    </Avatar>
                  )}

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      maxWidth: {
                        xs: '82%',
                        md: '75%'
                      },
                      borderRadius: 3,
                      bgcolor: isUser
                        ? 'primary.main'
                        : 'background.paper',
                      color: isUser
                        ? 'primary.contrastText'
                        : 'text.primary',
                      border: isUser
                        ? 'none'
                        : '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Stack spacing={1}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 800 }}
                      >
                        {isUser ? 'You' : 'Gize Tech Demo Assistant'}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                          lineHeight: 1.8
                        }}
                      >
                        {message.content}
                      </Typography>

                      {!isUser && (
                        <Tooltip title="Copy assistant response">
                          <IconButton
                            size="small"
                            aria-label="Copy assistant response"
                            onClick={() =>
                              void copyResponse(message.content)
                            }
                          >
                            <ContentCopyOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Typography
                        variant="caption"
                        sx={{ opacity: 0.7 }}
                      >
                        {new Date(
                          message.createdAt
                        ).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </Stack>
                  </Paper>

                  {isUser && (
                    <Avatar
                      sx={{ bgcolor: 'secondary.main' }}
                    >
                      <PersonOutlined />
                    </Avatar>
                  )}
                </Stack>
              );
            })}

            <div ref={messageEndRef} />
          </Stack>
        </Box>

        <Divider />

        <Box sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 700 }}
            >
              Suggested Questions
            </Typography>

            <Stack
              direction="row"
              sx={{ gap: 1, flexWrap: 'wrap' }}
            >
              {suggestedPrompts.map((prompt) => (
                <Chip
                  key={prompt.label}
                  label={prompt.label}
                  clickable
                  variant="outlined"
                  onClick={() => sendMessage(prompt.prompt)}
                />
              ))}
            </Stack>

            <Box
              component="form"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  multiline
                  maxRows={4}
                  label="Ask about Gize Tech"
                  placeholder="Type your question..."
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value)
                  }
                  slotProps={{
                    htmlInput: {
                      maxLength: 1000
                    }
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  endIcon={<SendOutlined />}
                  disabled={
                    !input.trim()
                  }
                  sx={{
                    minWidth: 120,
                    alignSelf: {
                      xs: 'stretch',
                      sm: 'flex-end'
                    }
                  }}
                >
                  Send
                </Button>
              </Stack>
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Conversation history is kept only in
              this page's current memory and is
              cleared when the page is reloaded.
            </Typography>
          </Stack>
        </Box>
      </Paper>
    </Stack>
  );
}