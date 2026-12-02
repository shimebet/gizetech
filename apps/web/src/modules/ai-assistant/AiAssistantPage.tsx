import { Link as RouterLink } from 'react-router-dom';

import {
  useEffect,
  useCallback,
  useRef,
  useState
} from 'react';

import {
  Alert,
  CircularProgress,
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
  suggestedPrompts,
  welcomeMessage
} from './ai-assistant.data';
import { sendAiChat } from './ai-assistant.api';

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
  const requestRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const busyRef = useRef(false);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>(
    () => [
      createMessage(1, 'assistant', welcomeMessage)
    ]
  );

  const [input, setInput] = useState('');

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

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

  const sendMessage = useCallback(async (value: string) => {
    const content = value.trim();

    if (!content || busyRef.current) {
      return;
    }

    busyRef.current = true;
    setIsSending(true);
    setChatError('');

    const history = messagesRef.current
      .filter((item) => item.id !== 1)
      .slice(-10)
      .map((item) => ({
        role: item.role,
        content: item.content
      }));

    const userMessage = createMessage(
      nextId.current++,
      'user',
      content
    );

    messagesRef.current = [
      ...messagesRef.current,
      userMessage
    ];

    setMessages([...messagesRef.current]);
    setInput('');

    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const result = await sendAiChat(
        content,
        history,
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      const assistantMessage: ChatMessage = {
        ...createMessage(nextId.current++, 'assistant', result.reply),
        mode: result.mode,
        fallbackReason: result.mode === 'fallback' ? result.reason : undefined
      };

      messagesRef.current = [
        ...messagesRef.current,
        assistantMessage
      ];

      setMessages([...messagesRef.current]);
    } catch (error) {
      if (!controller.signal.aborted) {
        setChatError(
          error instanceof Error
            ? error.message
            : 'Unexpected AI request error.'
        );
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        busyRef.current = false;
        setIsSending(false);
      }
    }
  }, []);
  function clearConversation() {
    requestRef.current?.abort();
    requestRef.current = null;
    busyRef.current = false;
    setIsSending(false);
    setChatError('');
    nextId.current = 2;

    const initial = [
      createMessage(1, 'assistant', welcomeMessage)
    ];

    messagesRef.current = initial;
    setMessages(initial);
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
            label="Hybrid Assistant - Live AI or Labeled Local Guidance"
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
          Messages are sent to the Gize Tech backend.
          If a live AI provider is configured, recent
          conversation history may be sent to that provider.
          Do not enter passwords or sensitive information.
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
            { label: 'Assistant Messages', value: assistantMessageCount },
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
                        {isUser ? 'You' : message.mode === 'fallback' ? 'Gize Tech Local Guidance' : 'Gize Tech AI Assistant'}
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
                      {!isUser && message.mode === 'fallback' && (
                        <Chip size="small" color="warning" variant="outlined"
                          label={message.fallbackReason === 'quota_exhausted'
                            ? 'Predefined guidance - API credits exhausted'
                            : message.fallbackReason === 'not_configured'
                              ? 'Predefined guidance - AI not configured'
                              : 'Predefined guidance - AI unavailable'} />
                      )}
                      {!isUser && message.mode === 'live' && (
                        <Chip size="small" color="success" variant="outlined" label="Live AI response" />
                      )}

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

            {isSending && (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <CircularProgress size={18} />
                <Typography variant="body2" color="text.secondary">
                  AI Assistant is responding...
                </Typography>
              </Stack>
            )}
            <div ref={messageEndRef} />
          </Stack>
        </Box>

        <Divider />

        <Box sx={{ p: 2 }}>
          <Stack spacing={2}>
            {chatError && (
              <Alert severity="warning" onClose={() => setChatError('')}>
                {chatError}
              </Alert>
            )}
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
                  onClick={() => void sendMessage(prompt.prompt)}
                />
              ))}
            </Stack>

            <Box
              component="form"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(input);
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
                    !input.trim() || isSending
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
              Conversation history is kept in
              this page's current memory and is
              cleared when reloaded. Recent messages are sent to the API.
            </Typography>
          </Stack>
        </Box>
      </Paper>
    </Stack>
  );
}