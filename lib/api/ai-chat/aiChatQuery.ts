// TanStack Query hooks cho AI chat
import {
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
    type InfiniteData,
} from '@tanstack/react-query'
import { ApiErrorResponse, WriteResponse, UseMutationOpts } from '@/interfaces/responseInterfaces'
import { AiChatQueryKey, aiChatQueryKeys } from './aiChatQueryKey'
import { aiChatApi } from './aiChatApi'
import { ClientQuery } from '@/hooks/useClientQuery'
import {
    AiConversationListResponse,
    AiMessageListResponse,
    CreateAiConversationPayload,
} from './aiChatInterface'

/** Fetch danh sách conversations — page-based */
interface UseGetConversationsArgs {
    pageSize?: number
    currentPage?: number
    enabled?: boolean
}

export const useGetConversations = (
    args: UseGetConversationsArgs = {},
    options?: { enabled?: boolean },
) => {
    const { pageSize = 20, currentPage = 1, enabled = true } = args

    const clientQuery: ClientQuery = {
        currentPage,
        pageSize,
        isPaginated: true,
    }

    return useQuery<AiConversationListResponse, ApiErrorResponse>({
        queryKey: aiChatQueryKeys.conversations({
            currentPage,
            pageSize,
        }),
        queryFn: () => aiChatApi.getConversations(clientQuery),
        enabled: enabled && options?.enabled !== false,
        staleTime: 30_000,
    })
}

/** Fetch messages của 1 conversation — cursor-based infinite query */
interface UseGetMessagesArgs {
    clientQuery: ClientQuery
    enabled?: boolean
}

export const useGetMessages = ({ clientQuery, enabled = true }: UseGetMessagesArgs) => {
    return useInfiniteQuery<
        AiMessageListResponse,
        ApiErrorResponse,
        InfiniteData<AiMessageListResponse, string | null>,
        ReturnType<typeof aiChatQueryKeys.messages>,
        string | null
    >({
        queryKey: aiChatQueryKeys.messages(clientQuery),

        initialPageParam: null,

        queryFn: ({ pageParam }) => {
            return aiChatApi.getMessages({
                ...clientQuery,
                cursor: pageParam,
            })
        },

        getNextPageParam: (lastPage) =>
            lastPage.cursorPagination.hasNext ? lastPage.cursorPagination.nextCursor : undefined,

        enabled,
    })
}

/** Mutation tạo conversation mới + auto-invalidate list */
export const useCreateConversation = (options?: UseMutationOpts) => {
    const queryClient = useQueryClient()

    return useMutation<WriteResponse, ApiErrorResponse, CreateAiConversationPayload>({
        mutationKey: [AiChatQueryKey.CREATE_CONVERSATION],
        mutationFn: (payload) => aiChatApi.createConversation(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: [AiChatQueryKey.GET_CONVERSATIONS],
            })
        },
        ...options,
    })
}
