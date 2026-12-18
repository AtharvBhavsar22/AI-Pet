export {};

declare global {
  interface Window {
    petAPI: {
      show: () => Promise<boolean>;
      hide: () => Promise<boolean>;

      setMousePassthrough: (ignore: boolean) => Promise<boolean>;

      notify: (title: string, body: string) => Promise<boolean>;

      getSystemInfo: () => Promise<{
        appVersion: string;
        appName: string;
        platform: {
          platform: string;
          architecture: string;
          release: string;
          hostname: string;
          isWindows: boolean;
          isMacOS: boolean;
          isLinux: boolean;
        };
      }>;

      launchApplication: (
        appId: string,
        confirmed: boolean,
      ) => Promise<boolean>;

      saveSecret: (
        key: string,
        value: string,
        confirmed: boolean,
      ) => Promise<boolean>;

      readSecret: (key: string) => Promise<string | null>;
    };

    pet: {
      play: (behaviourId: string) => Promise<void>;
      playDefinition: (
        behaviour: import("./renderer/behaviours/BehaviourTypes").BehaviourDefinition,
      ) => Promise<void>;
      list: () => string[];
    };
  }
}
