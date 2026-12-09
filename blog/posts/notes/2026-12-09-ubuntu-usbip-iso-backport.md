# CVE-2026-31607을 다시 살펴보다 찾은 Ubuntu USB/IP의 ISO 경계 검사 누락

활빈당 팀원 `MaruDev_`는 CVE-2026-31607의 수정 내용을 다시 분석하던 중, Ubuntu 26.04 LTS의 Raspberry Pi용 커널에 USB/IP 등시성 전송의 경계를 검사하는 패치 세 건이 빠져 있음을 발견해 제보했다. 이 제보는 Ubuntu 버그 #2191375로 공개됐다.

## 패킷 수가 맞으면 버퍼도 안전할까?

USB/IP를 쓰면 다른 컴퓨터에 꽂힌 USB 장치를 로컬 장치처럼 사용할 수 있다. USB 마이크처럼 일정한 간격으로 데이터를 주고받는 장치는 등시성(isochronous, ISO) 전송을 쓴다. 리눅스 클라이언트 드라이버 `vhci-hcd`는 여러 프레임을 하나의 USB 요청 블록(URB)에 담아 처리한다.

CVE-2026-31607의 수정 지점은 서버의 전송 완료 응답인 `USBIP_RET_SUBMIT`을 읽는 곳이다. `usbip_pack_ret_submit()`은 응답의 패킷 수(`number_of_packets`)가 음수이거나 원래 요청에 확보한 프레임 수보다 크면 그 값을 사용하지 않도록 바뀌었다. Ubuntu에도 이 수정이 백포트됐다. [Ubuntu의 CVE-2026-31607 설명](https://ubuntu.com/security/CVE-2026-31607) · [패킷 수 검사를 추가한 커밋 2ab833a16a82](https://github.com/torvalds/linux/commit/2ab833a16a825373aad2ba7d54b572b277e95b71)

프레임이 요청한 개수만큼 돌아와도, 각 프레임의 데이터가 전송 버퍼 안에 들어가는지는 별개의 문제다. MaruDev_는 패킷 수 검사에서 한 단계 더 들어가, 클라이언트가 프레임 길이를 읽고 데이터를 제자리에 놓는 코드까지 Ubuntu 커널과 업스트림에서 대조했다.

## Raspberry Pi 4B에서 확인한 영향

제보 당시 Raspberry Pi 4B에서 실행 중이던 커널은 Ubuntu 26.04 LTS의 `linux-raspi 7.0.0-1024.24`였다. USB/IP 서버가 잘못된 ISO 프레임 정보를 보내면 클라이언트 커널이 전송 버퍼 밖을 읽거나 쓸 수 있었다. 경계 밖 읽기는 인접한 커널 메모리의 내용을 노출할 수 있고, 경계 밖 쓰기는 그 메모리를 손상할 수 있다. 이 경로는 클라이언트가 원격 ISO 장치를 USB/IP로 연결해 사용할 때 실행된다.

이 장비에서 검증한 것은 **경계 밖 쓰기(OOB write)의 영향**과 **업스트림 경계 검사가 해당 쓰기를 막는다는 점**이다. Cengiz Can이 2026년 12월 9일(한국시간) Launchpad에 등록한 리포트에는 MaruDev_의 제보·검증 크레딧이 **Yongjin Lee**라는 이름으로 실려 있다. [Ubuntu 버그 #2191375 원문](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375)

## Linux 7.1에 들어간 세 가지 검사

Kelvin Mbogo가 작성한 세 패치는 `drivers/usb/usbip/usbip_common.c`에서 서로 다른 값을 검사한다. 패치 전에는 프레임 길이의 합계가 부호 있는 정수의 표현 범위를 벗어날 수 있었다. 프레임을 재배치하는 코드에도 복사할 양쪽 범위를 확인하는 검사가 빠져 있었다.

| 처리 지점 | 패치가 확인하는 내용 | 업스트림 커밋 |
| --- | --- | --- |
| `usbip_recv_iso()`에서 수신 공간 크기를 계산할 때 | ISO 패킷 수를 제한해 크기 계산 중 정수 오버플로를 방지한다. | [1897852293fa](https://github.com/torvalds/linux/commit/1897852293faca4c2be51e0a19f739622f771623) |
| 같은 함수에서 프레임별 `actual_length`를 읽을 때 | 각 프레임의 실제 길이를 전송 버퍼 크기와 대조한 뒤 누적한다. | [591c1d972d8f](https://github.com/torvalds/linux/commit/591c1d972d8f19862ecd7279c7ef4df48b0a9b33) |
| `usbip_pad_iso()`에서 데이터를 재배치할 때 | 복사를 시작하기 전에 읽을 범위와 쓸 범위가 모두 전송 버퍼 안에 있는지 확인한다. | [74a2287209a8](https://github.com/torvalds/linux/commit/74a2287209a858470d15e2996ead2337bd293ff4) |

## Ubuntu 커널별 반영 상태

**2026년 12월 9일(한국시간) 기준**, Launchpad의 Ubuntu `linux` 항목과 일곱 릴리스별 항목은 모두 `New`였다. 리포트는 당시 업스트림 `linux-stable`과 Ubuntu의 7.1 미만 커널에서 이 세 패치의 백포트가 빠졌다고 설명한다. 같은 Ubuntu 26.04 LTS 안에서도 기본 `linux`와 Raspberry Pi용 `linux-raspi`는 따로 배포되므로, 운영 중인 장비는 커널 패키지 이름과 빌드 버전을 함께 확인해야 한다. [Launchpad의 릴리스별 처리 상태](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375)

- **Ubuntu 26.10(Stonking)과 7.3 기반 HWE·OEM 커널**에는 세 패치가 이미 포함돼 있다고 리포트에 명시돼 있다.
- **Resolute 7.0, Noble 6.8, Jammy 5.15, Focal 5.4, Bionic 4.15, Xenial 4.4**는 업스트림 패치를 그대로 적용할 수 있는 대상으로 분류됐다.
- **Trusty 3.13**은 USB/IP 코드가 `drivers/staging/usbip/`에 있고 `USBIP_MAX_ISO_PACKETS` 정의도 없어 별도 조정이 필요하다.

백포트 검증 계획에는 대상 커널의 빌드·부팅과 두 가지 전송 검사가 들어 있다. 정상 장치의 ISO 전송은 계속 동작해야 하고, 버퍼 경계를 벗어나는 응답은 메모리를 복사하기 전에 거부해야 한다. 기존 드라이버가 받아들이던 비표준 응답을 보내는 장치에서는 이 동작 변화가 드러날 수 있다. [원문 리포트의 테스트 계획과 회귀 범위](https://bugs.launchpad.net/ubuntu/+source/linux/+bug/2191375/comments/0)
