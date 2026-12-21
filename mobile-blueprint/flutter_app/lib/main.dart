import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

const apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:8000',
);

void main() => runApp(const SumiAiApp());

class SumiAiApp extends StatefulWidget {
  const SumiAiApp({super.key});

  @override
  State<SumiAiApp> createState() => _SumiAiAppState();
}

class _SumiAiAppState extends State<SumiAiApp> {
  bool isDark = true;
  bool isTelugu = false;

  @override
  Widget build(BuildContext context) {
    final colorScheme = ColorScheme.fromSeed(
      seedColor: const Color(0xFF8B5CF6),
      brightness: isDark ? Brightness.dark : Brightness.light,
    );
    return MaterialApp(
      title: 'SUMI AI',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: colorScheme,
        scaffoldBackgroundColor: isDark ? const Color(0xFF07060B) : const Color(0xFFF7F6FA),
      ),
      home: SumiChatScreen(
        isDark: isDark,
        isTelugu: isTelugu,
        onToggleTheme: () => setState(() => isDark = !isDark),
        onToggleLang: () => setState(() => isTelugu = !isTelugu),
      ),
    );
  }
}

class SumiChatScreen extends StatefulWidget {
  const SumiChatScreen({
    super.key,
    required this.isDark,
    required this.isTelugu,
    required this.onToggleTheme,
    required this.onToggleLang,
  });

  final bool isDark;
  final bool isTelugu;
  final VoidCallback onToggleTheme;
  final VoidCallback onToggleLang;

  @override
  State<SumiChatScreen> createState() => _SumiChatScreenState();
}

class _SumiChatScreenState extends State<SumiChatScreen> {
  final TextEditingController _controller = TextEditingController();
  final List<Map<String, String>> _messages = [];
  bool _loading = false;

  Future<void> _sendMessage() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _loading) return;
    setState(() {
      _messages.add({'role': 'user', 'content': text});
      _loading = true;
      _controller.clear();
    });
    try {
      final resp = await http.post(
        Uri.parse('$apiBaseUrl/api/chat'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'message': text,
          'language': widget.isTelugu ? 'te' : 'auto',
        }),
      );
      final data = jsonDecode(resp.body) as Map<String, dynamic>;
      setState(() {
        _messages.add({
          'role': 'assistant',
          'content': (data['reply'] ?? 'No response').toString(),
        });
      });
    } catch (e) {
      setState(() {
        _messages.add({'role': 'assistant', 'content': 'Connection error: $e'});
      });
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SUMI AI', style: TextStyle(fontWeight: FontWeight.w600)),
        actions: [
          TextButton(
            onPressed: widget.onToggleLang,
            child: Text(widget.isTelugu ? 'EN' : 'తెలుగు'),
          ),
          IconButton(
            onPressed: widget.onToggleTheme,
            icon: Icon(widget.isDark ? Icons.light_mode : Icons.dark_mode),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: _messages.isEmpty
                ? Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 112,
                          height: 112,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            gradient: RadialGradient(
                              colors: [Color(0xFFC4B5FD), Color(0xFF7C3AED), Color(0xFF2E1065)],
                            ),
                          ),
                        ),
                        const SizedBox(height: 20),
                        Text(
                          widget.isTelugu ? 'నమస్కారం! నేను SUMI AI' : 'Hello, I am SUMI AI',
                          style: Theme.of(context).textTheme.headlineSmall,
                        ),
                      ],
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _messages.length,
                    itemBuilder: (context, index) {
                      final msg = _messages[index];
                      final isUser = msg['role'] == 'user';
                      return Align(
                        alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          decoration: BoxDecoration(
                            color: isUser ? const Color(0xFF6D28D9) : Theme.of(context).colorScheme.surfaceContainerHighest,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            msg['content'] ?? '',
                            style: TextStyle(color: isUser ? Colors.white : null),
                          ),
                        ),
                      );
                    },
                  ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _controller,
                      onSubmitted: (_) => _sendMessage(),
                      decoration: InputDecoration(
                        hintText: widget.isTelugu ? 'సందేశం టైప్ చేయండి...' : 'Ask SUMI AI anything...',
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(24)),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    onPressed: _loading ? null : _sendMessage,
                    icon: const Icon(Icons.arrow_upward),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
