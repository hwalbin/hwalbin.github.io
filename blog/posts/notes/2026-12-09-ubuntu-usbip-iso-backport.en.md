# Revisiting CVE-2026-31607 uncovered missing USB/IP isochronous bounds checks in Ubuntu

While reviewing the fix for CVE-2026-31607, Hwalbin member **MaruDev_** found that Ubuntu 26.04 LTS's Raspberry Pi kernel was missing three bounds checks for USB/IP isochronous transfers. MaruDev_ reported the gap. Ubuntu now tracks it as bug #2191375.

## Does the right packet count mean the data fits?

USB/IP lets a client use a USB device attached to another computer. Devices such as USB microphones use isochronous (ISO) transfers to deliver data at regular intervals. On Linux, the client driver, `vhci-hcd`, handles multiple frames in a single USB request block (URB).

The fix for CVE-2026-31607 checks the packet count in the server's transfer-completion response, `USBIP_RET_SUBMIT`. In `usbip_pack_ret_submit()`, the client no longer accepts a negative `number_of_packets` or a count larger than the number of frames reserved for the original request. Ubuntu had backported that change. [Ubuntu's CVE-2026-31607 entry](https://ubuntu.com/security/CVE-2026-31607) · [Packet-count fix 2ab833a16a82](https://github.com/torvalds/linux/commit/2ab833a16a825373aad2ba7d54b572b277e95b71)

A response can contain exactly the requested number of frames and still describe data that extends beyond the transfer buffer. MaruDev_ followed the review past the packet-count check and compared how Ubuntu and upstream Linux read the frame lengths and move the data into position.

## What the Raspberry Pi 4B check established

The reported setup was a **Raspberry Pi 4B running Ubuntu 26.04 LTS with `linux-raspi 7.0.0-1024.24`**. With a remote isochronous USB device attached through USB/IP, invalid frame information from the server could make the client kernel read or write past the transfer buffer. An out-of-bounds read can expose adjacent kernel memory. An out-of-bounds write can corrupt it.

The hardware verification covered the **out-of-bounds write** and confirmed that the **upstream bounds check prevented it**. Cengiz Can filed the public Launchpad report on December 8, 2026 UTC (December 9 in Korea). The report credits MaruDev_ under the name **Yongjin Lee** for reporting the Ubuntu backport gap and verifying the write and its fix. [Ubuntu bug #2191375](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375)

## The three bounds checks in Linux 7.1

Kelvin Mbogo authored three patches in `drivers/usb/usbip/usbip_common.c`. Before these changes, the sum of the frame lengths could overflow its signed integer accumulator. The code that moved frames into position also lacked checks on both ends of the copy.

| Where the check runs | What the patch checks | Upstream commit |
| --- | --- | --- |
| Sizing the incoming descriptor array in `usbip_recv_iso()` | Bounds the ISO packet count to prevent integer overflow in the size calculation. | [1897852293fa](https://github.com/torvalds/linux/commit/1897852293faca4c2be51e0a19f739622f771623) |
| Reading each frame's `actual_length` in the same function | Checks each frame's actual length against the transfer-buffer size before adding it to the total. | [591c1d972d8f](https://github.com/torvalds/linux/commit/591c1d972d8f19862ecd7279c7ef4df48b0a9b33) |
| Moving frame data into position in `usbip_pad_iso()` | Checks that both the source range and the destination range fit in the transfer buffer before copying. | [74a2287209a8](https://github.com/torvalds/linux/commit/74a2287209a858470d15e2996ead2337bd293ff4) |

## Ubuntu backport status

On **December 9, 2026 (KST)**, the Ubuntu `linux` task and all seven release-specific tasks on Launchpad were marked `New`. The report identified the three patches as missing from upstream `linux-stable` and Ubuntu kernels older than 7.1 at the time of filing. Ubuntu 26.04 LTS ships the generic `linux` and Raspberry Pi `linux-raspi` kernels separately, so checking a deployment requires both its kernel package name and its build version. [Launchpad release tasks](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375)

- **Ubuntu 26.10 (Stonking) and the 7.3-based HWE and OEM trees** already contained all three commits, according to the report.
- **Resolute 7.0, Noble 6.8, Jammy 5.15, Focal 5.4, Bionic 4.15, and Xenial 4.4** were listed as clean cherry-pick candidates.
- **Trusty 3.13** requires an adaptation. Its USB/IP code is under `drivers/staging/usbip/`, and the tree does not define `USBIP_MAX_ISO_PACKETS`.

The proposed backport tests cover building and booting each target kernel, then checking two outcomes. Compliant devices should continue to stream over USB/IP. The driver should reject a response that describes data outside the buffer before copying it. Devices that relied on the old driver accepting noncompliant responses may see transfers rejected after the update. [Original test plan and regression scope](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375/comments/0)
