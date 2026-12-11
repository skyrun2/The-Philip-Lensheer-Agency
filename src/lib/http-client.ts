import { CMS_API_BASE_URL } from "@/constants/app-constants";

interface RequestOptions extends RequestInit {
  nextRevalidateSeconds?: number;
}

export async function fetchFromCms<TResponse>(
  endpointPath: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const { nextRevalidateSeconds = 60, headers, ...restOptions } = options;
  const normalizedUrl = `${CMS_API_BASE_URL}${endpointPath}`;

  const response = await fetch(normalizedUrl, {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    next: { revalidate: nextRevalidateSeconds },
  });

  if (!response.ok) {
    throw new Error(`CMS request failed (${response.status}): ${endpointPath}`);
  }

  return (await response.json()) as TResponse;
}