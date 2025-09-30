import OpenAI from 'openai'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatCompletionResponse {
  content: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export class OpenAIService {
  private client: OpenAI
  private model: string

  constructor(apiKey: string, model: string = 'deepseek-chat') {
    this.client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com/v1'
    })
    this.model = model
  }

  async chatWithLLM(messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    try {
      console.log('OpenAIService received messages:', messages.length)
      
      if (!messages || messages.length === 0) {
        throw new Error('No messages provided to DeepSeek API')
      }

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        temperature: 0.7,
        max_tokens: 2000
      })

      const choice = response.choices[0]
      if (!choice || !choice.message.content) {
        throw new Error('No response from DeepSeek API')
      }

      return {
        content: choice.message.content,
        usage: response.usage ? {
          prompt_tokens: response.usage.prompt_tokens,
          completion_tokens: response.usage.completion_tokens,
          total_tokens: response.usage.total_tokens
        } : undefined
      }
    } catch (error) {
      console.error('DeepSeek API error:', error)
      throw new Error('Failed to get response from DeepSeek AI')
    }
  }
}
