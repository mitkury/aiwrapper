#!/bin/sh
set -eu
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends xvfb xauth xdotool scrot x11-utils x11-xserver-utils openbox tint2 \
  dbus-x11 mousepad galculator firefox-esr fonts-dejavu-core adwaita-icon-theme libglib2.0-bin dconf-gsettings-backend
apt-get clean

id -u deskuser >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deskuser
cat >/usr/local/bin/desk-session <<'SESSION'
#!/bin/sh
set -eu
cd "$HOME"
xset s off
xsetroot -solid '#28445a'
openbox &
tint2 &
if [ ! -f Receipt.txt ]; then
  printf 'Dinner receipt\n\nBill amount     42\nTip percent     15\n\nTotal         \n' >Receipt.txt
  gsettings set org.xfce.mousepad.preferences.view use-default-monospace-font false
  gsettings set org.xfce.mousepad.preferences.view font-name 'DejaVu Sans Mono 18'
fi
mousepad Receipt.txt &
wait
SESSION
chmod 755 /usr/local/bin/desk-session
cat >/etc/systemd/system/desk.service <<'UNIT'
[Unit]
Description=AIWrapper virtual desktop
After=network.target

[Service]
User=deskuser
WorkingDirectory=/home/deskuser
ExecStart=/usr/bin/xvfb-run -n 1 -f /home/deskuser/.Xauthority -s "-screen 0 1024x704x24 -nolisten tcp -noreset" dbus-run-session /usr/local/bin/desk-session
Restart=on-failure

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now desk.service
