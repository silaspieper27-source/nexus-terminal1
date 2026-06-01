package com.nexusterminal;

import android.app.Application;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;
import java.util.ArrayList;
import java.util.List;

public class MainApplication extends Application implements ReactApplication {
    private final ReactNativeHost mReactNativeHost = new ReactNativeHost(this) {
        @Override
        public boolean getUseDeveloperSupport() {
            return BuildConfig.DEBUG;
        }

        @Override
        protected List<ReactPackage> getPackages() {
            List<ReactPackage> packages = new ArrayList<>();
            packages.add(new ReactPackage() {
                @Override
                public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
                    List<NativeModule> modules = new ArrayList<>();
                    modules.add(new CpuRamModule(reactContext));
                    modules.add(new AppListModule(reactContext));
                    return modules;
                }

                @Override
                public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
                    return new ArrayList<>();
                }
            });
            return packages;
        }

        @Override
        protected String getJSMainModuleName() {
            return "index";
        }
    };

    @Override
    public ReactNativeHost getReactNativeHost() {
        return mReactNativeHost;
    }
}
