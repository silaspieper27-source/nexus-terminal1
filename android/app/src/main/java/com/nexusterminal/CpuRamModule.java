package com.nexusterminal;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import java.io.BufferedReader;
import java.io.FileReader;

import org.json.JSONObject;

public class CpuRamModule extends ReactContextBaseJavaModule {
    public CpuRamModule(ReactApplicationContext reactContext) { super(reactContext); }

    @Override
    public String getName() { return "CpuRamModule"; }

    @ReactMethod
    public void getCpuUsage(Promise promise){
        try{
            BufferedReader br = new BufferedReader(new FileReader("/proc/stat"));
            String line = br.readLine();
            br.close();
            if(line == null){ promise.resolve(0); return; }
            String[] toks = line.split(" ");
            long user = Long.parseLong(toks[2]);
            long nice = Long.parseLong(toks[3]);
            long system = Long.parseLong(toks[4]);
            long idle = Long.parseLong(toks[5]);
            long total = user + nice + system + idle;
            // naive usage calculation (not ideal across intervals)
            double usage = ((double)(total - idle) / (double)total) * 100.0;
            promise.resolve(usage);
        }catch(Exception e){ promise.reject("err", e); }
    }

    @ReactMethod
    public void getMemInfo(Promise promise){
        try{
            BufferedReader br = new BufferedReader(new FileReader("/proc/meminfo"));
            String line;
            long total=0, free=0, avail=0;
            while((line = br.readLine()) != null){
                if(line.startsWith("MemTotal")) total = parseKb(line);
                if(line.startsWith("MemAvailable")) { avail = parseKb(line); break; }
            }
            br.close();
            long used = total - avail;
            JSONObject obj = new JSONObject();
            obj.put("total", total * 1024);
            obj.put("used", used * 1024);
            promise.resolve(obj.toString());
        }catch(Exception e){ promise.reject("err", e); }
    }

    private long parseKb(String line){
        String[] parts = line.split("\\s+");
        return Long.parseLong(parts[1]);
    }
}
