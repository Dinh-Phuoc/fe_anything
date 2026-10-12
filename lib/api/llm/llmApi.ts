import { BaseApi } from '../baseApi'

export class LlmApi extends BaseApi {
    constructor() {
        super('/ai')
    }

    async chatStream(request: any, signal) {
        return this.post(
            `/chat-stream`,
            request,
            {
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'text/event-stream',
                },
                adapter: 'fetch',
                responseType: 'stream',
                signal: signal,
            },
            { rawData: true },
        )
    }
}

export const llmApi = new LlmApi()
