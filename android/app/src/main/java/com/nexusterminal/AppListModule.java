package com.nexusterminal;

import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

import java.util.List;

import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

import java.util.ArrayList;
import java.util.List;

public class AppListModule extends ReactContextBaseJavaModule {
    private ReactApplicationContext ctx;
    private final List<String> lastAppPackages = new ArrayList<>();

    public AppListModule(ReactApplicationContext reactContext){
        super(reactContext);
        ctx = reactContext;
    }

    @Override
    public String getName(){ return "AppListModule"; }

    @ReactMethod
    public void getInstalledApps(boolean onlyGames, Promise promise){
        try{
            PackageManager pm = ctx.getPackageManager();
            List<ApplicationInfo> apps = pm.getInstalledApplications(PackageManager.GET_META_DATA);
            WritableArray arr = Arguments.createArray();
            lastAppPackages.clear();
            int idx=1;
            for(ApplicationInfo ai: apps){
                Intent launchIntent = pm.getLaunchIntentForPackage(ai.packageName);
                if(launchIntent == null) continue;
                boolean isSystem = (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0;
                if(isSystem) continue;
                if(onlyGames){
                    String category = ai.category == ApplicationInfo.CATEGORY_GAME ? "game" : "other";
                    if(!"game".equals(category)) continue;
                }
                WritableMap m = Arguments.createMap();
                m.putInt("index", idx);
                m.putString("name", pm.getApplicationLabel(ai).toString());
                m.putString("package", ai.packageName);
                arr.pushMap(m);
                lastAppPackages.add(ai.packageName);
                idx++;
            }
            promise.resolve(arr);
        }catch(Exception e){ promise.reject("err", e); }
    }

    @ReactMethod
    public void launchApp(String packageName){
        try{
            Intent intent = ctx.getPackageManager().getLaunchIntentForPackage(packageName);
            if(intent != null){ intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); ctx.startActivity(intent); }
        }catch(Exception e){ }
    }

    @ReactMethod
    public void launchByIndex(int index){
        try{
            if(index <= 0 || index > lastAppPackages.size()) return;
            String packageName = lastAppPackages.get(index - 1);
            launchApp(packageName);
        }catch(Exception e){ }
    }
}
