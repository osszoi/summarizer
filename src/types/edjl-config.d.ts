declare module '@edjl/config' {
  export function loadCredentials(project: string): any;
  export function saveCredentials(project: string, credentials: any): void;
}
