package com.example.ledcontroller;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Set;
import java.util.UUID;

public class MainActivity extends AppCompatActivity {

    private BluetoothAdapter btAdapter;
    private BluetoothSocket btSocket;
    private OutputStream outStream;
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            ActivityCompat.requestPermissions(this, new String[]{
                Manifest.permission.BLUETOOTH_CONNECT,
                Manifest.permission.BLUETOOTH_SCAN
            }, 1);
        }

        btAdapter = BluetoothAdapter.getDefaultAdapter();

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 40, 40, 40);
        layout.setGravity(Gravity.CENTER);
        // Fundal cu poza ta din res/drawable/poza.jpg
        layout.setBackgroundResource(R.drawable.poza);

        // Poza afișată și sus ca banner
        ImageView banner = new ImageView(this);
        banner.setImageResource(R.drawable.poza);
        banner.setAdjustViewBounds(true);
        banner.setMaxHeight(400);
        layout.addView(banner);

        addBtn(layout, "Conectează Bluetooth", "#00C853", v -> showDevices());
        addBtn(layout, "Roșu", "#E53935", v -> sendCmd("1"));
        addBtn(layout, "Verde", "#43A047", v -> sendCmd("2"));
        addBtn(layout, "Albastru", "#1E88E5", v -> sendCmd("3"));
        addBtn(layout, "Alb", "#FFFFFF", v -> sendCmd("4"));
        addBtn(layout, "Curcubeu", "#FF9800", v -> sendCmd("5"));
        addBtn(layout, "Oprit", "#333333", v -> sendCmd("0"));

        setContentView(layout);
    }

    private void addBtn(LinearLayout parent, String text, String hex, android.view.View.OnClickListener listener) {
        Button b = new Button(this);
        b.setText(text);
        b.setBackgroundColor(Color.parseColor(hex));
        b.setTextColor(hex.equals("#FFFFFF") ? Color.BLACK : Color.WHITE);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        params.setMargins(0, 16, 0, 0);
        b.setLayoutParams(params);
        b.setOnClickListener(listener);
        parent.addView(b);
    }

    private void showDevices() {
        Set<BluetoothDevice> paired = btAdapter.getBondedDevices();
        ArrayList<BluetoothDevice> list = new ArrayList<>(paired);
        String[] names = new String[list.size()];
        for (int i = 0; i < list.size(); i++) {
            names[i] = list.get(i).getName() + "\n" + list.get(i).getAddress();
        }
        new AlertDialog.Builder(this)
            .setTitle("Alege HC-05 / HC-06")
            .setItems(names, (d, which) -> connect(list.get(which)))
            .show();
    }

    private void connect(BluetoothDevice device) {
        try {
            btSocket = device.createRfcommSocketToServiceRecord(SPP_UUID);
            btSocket.connect();
            outStream = btSocket.getOutputStream();
            Toast.makeText(this, "Conectat la " + device.getName(), Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Eroare conectare!", Toast.LENGTH_SHORT).show();
        }
    }

    private void sendCmd(String cmd) {
        try {
            if (outStream != null) outStream.write(cmd.getBytes());
            else Toast.makeText(this, "Conectează Bluetooth întâi!", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Eroare trimitere", Toast.LENGTH_SHORT).show();
        }
    }
  }
  
