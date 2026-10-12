# Chuẩn hóa API Client - Cursor Pagination

## Mục đích

Dùng chung pattern cho cursor pagination, error handling, và cache management trong React Query.

---

## 1. API Response Types

```typescript
// Backend response structure
interface ApiResponse<T> {
    statusCode: number
    message: string
    success: boolean
    data: T
    error?: string | null
    errors?: string[] | null
}

// Cursor pagination
interface CursorPaginatedResponse<T> {
    data: T[]
    cursorPagination: {
        nextCursor?: string
        hasNext: boolean
    }
}

// Page pagination (legacy)
interface PagePaginatedResponse<T> {
    data: T[]
    pagePagination: {
        currentPage: number
        pageSize: number
        totalItems: number
        totalPages: number
        hasNext: boolean
        hasPrev: boolean
    }
}
```

---

## 2. API Client

```typescript
// lib/api/x-xxxApi.ts
import { BaseApi } from '../baseApi'

export class XxxApi extends BaseApi {
    constructor() {
        super('/xxx')  // endpoint path
    }

    // Cursor pagination
    async getXxx(params: {
        cursor?: string
        limit?: number
    } = {}): Promise<any> {
        return this.get('', { params })
    }

    // Single item
    async getById(id: string): Promise<any> {
        return this.get(`/${id}`)
    }

    // Create
    async create(data: CreateXxxDto): Promise<any> {
        return this.post('', data, undefined, { requireAuth: true })
    }

    // Update
    async update(id: string, data: UpdateXxxDto): Promise<any> {
        return this.put(`/${id}`, data, undefined, { requireAuth: true })
    }

    // Delete
    async delete(id: string): Promise<any> {
        return this.delete(`/${id}`, undefined, { requireAuth: true })
    }
}

export const xxxApi = new XxxApi()
```

---

## 3. Query Keys

```typescript
// lib/api/xxx/xxxQueryKey.ts
export const xxxQueryKeys = {
    list: (limit: number = 20) => ['xxx', 'list', { limit }] as const,
    detail: (id: string) => ['xxx', 'detail', id] as const,
}
```

---

## 4. React Query Hooks

### Infinite Query cho Cursor Pagination

```typescript
// lib/api/xxx/xxxQuery.ts
'use client'

import { useMutation, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import { xxxApi } from './xxxApi'

// Get list với infinite query
export function useGetXxx(limit: number = 20) {
    return useInfiniteQuery({
        queryKey: ['xxx', 'list', { limit }],
        queryFn: ({ pageParam }) =>
            xxxApi.getXxx({ cursor: pageParam, limit }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) => {
            const pagination = lastPage?.cursorPagination
            if (pagination?.hasNext && pagination.nextCursor) {
                return pagination.nextCursor
            }
            return undefined
        },
        select: (data) => ({
            pages: data.pages.map((page) => page.data ?? []),
            pageParams: data.pageParams,
        }),
    })
}

// Get single item
export function useGetXxxById(id: string) {
    return useQuery({
        queryKey: ['xxx', 'detail', id],
        queryFn: () => xxxApi.getById(id),
        enabled: !!id,
    })
}

// Create
export function useCreateXxx() {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: (data: CreateXxxDto) => xxxApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['xxx'] })
        },
    })
}

// Update
export function useUpdateXxx() {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateXxxDto }) =>
            xxxApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['xxx'] })
        },
    })
}

// Delete
export function useDeleteXxx() {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: (id: string) => xxxApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['xxx'] })
        },
    })
}
```

---

## 5. Optimistic Update Pattern

```typescript
// Update với optimistic UI
export function useUpdateXxx() {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateXxxDto }) =>
            xxxApi.update(id, data),
        onMutate: async ({ id, data }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['xxx'] })
            
            // Snapshot previous value
            const previous = queryClient.getQueryData(['xxx', 'detail', id])
            
            // Optimistically update
            queryClient.setQueryData(['xxx', 'detail', id], (old: any) => ({
                ...old,
                data: { ...old.data, ...data }
            }))
            
            return { previous }
        },
        onError: (err, { id }, context) => {
            // Rollback on error
            if (context?.previous) {
                queryClient.setQueryData(['xxx', 'detail', id], context.previous)
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['xxx'] })
        },
    })
}
```

---

## 6. Infinite Scroll Component

```typescript
// components/xxx/XxxList.tsx
'use client'

import { useGetXxx } from '@/lib/api/xxx/xxxQuery'
import { BiLoader } from 'react-icons/bi'

export function XxxList() {
    const {
        data,
        isLoading,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useGetXxx(20)

    // Flatten pages
    const items = data?.pages.flatMap((page) => page) ?? []

    // Infinite scroll trigger
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.target as HTMLDivElement
        if (target.scrollHeight - target.scrollTop <= target.clientHeight + 100) {
            if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage()
            }
        }
    }

    if (isLoading) {
        return <div className="flex justify-center p-8">
            <BiLoader className="animate-spin" />
        </div>
    }

    if (error) {
        return <div className="text-red-500">Có lỗi xảy ra</div>
    }

    return (
        <div onScroll={handleScroll}>
            {items.map((item) => (
                <XxxItem key={item.id} item={item} />
            ))}
            {isFetchingNextPage && (
                <div className="flex justify-center p-4">
                    <BiLoader className="animate-spin" />
                </div>
            )}
        </div>
    )
}
```

---

## 7. Error Handling

```typescript
// Trong component
const { data, isLoading, error } = useGetXxx()

if (error) {
    // Check error type
    if (error.response?.status === 401) {
        // Redirect to login
    } else if (error.response?.status === 403) {
        // Show forbidden message
    } else {
        // Show generic error
        toast.error('Có lỗi xảy ra, vui lòng thử lại')
    }
}
```

---

## 8. Query Invalidation

```typescript
// Sau khi create/update/delete, invalidate queries
queryClient.invalidateQueries({ queryKey: ['xxx'] })

// Hoặc invalidate cụ thể hơn
queryClient.invalidateQueries({ queryKey: ['xxx', 'list'] })
queryClient.invalidateQueries({ queryKey: ['xxx', 'detail', id] })
```

---

## 9. Checklist

- [ ] Tạo `XxxApi` class extend `BaseApi`
- [ ] Tạo `XxxQueryKeys` object
- [ ] Dùng `useInfiniteQuery` cho cursor pagination
- [ ] Dùng `useQuery` cho single item
- [ ] Dùng `useMutation` cho create/update/delete
- [ ] Invalidate queries sau mutation
- [ ] Handle loading/error states
- [ ] Flatten pages cho infinite scroll
