# 세계은행 물류성과 데이터 · WB LPI

[GitHub Pages 대시보드](https://trade-data-lab.github.io/WB_LPI/) · [데이터 수집 내역](https://github.com/trade-data-lab/WB_LPI/actions/workflows/collect.yml)

세계은행의 물류성과지수(Logistics Performance Index)와 운송 추적 기반 물류성과 지표(Logistics Performance Indicators 2.0)를 저장하고 비교합니다. 2026-12-22에 수집한 Data360 공식 공개 관측값을 사용했습니다.

| 자료 | 공개 기준연도 | 지표 수 | 경제권 | 관측 레코드 |
| --- | --- | ---: | ---: | ---: |
| [LPI 2.0 · WB_LPI_20](https://data360.worldbank.org/en/dataset/WB_LPI_20) | 2023, 2024 | 21 | 224 | 16,041 |
| [설문형 LPI · WB_LPI](https://data360.worldbank.org/en/dataset/WB_LPI) | 2007, 2010, 2012, 2014, 2016, 2018, 2023 | 7 | 171 | 32,304 |

원자료 행 수는 평균·중앙값·순위 등 세부 관측과 공개 집계치를 포함합니다. LPI 2.0 파일에는 224개 경제권과 14개 집계 코드가 있습니다. 설문 자료의 171개 경제권에는 당시 시계열의 유고슬라비아 코드가 포함됩니다. 지표·연도마다 실제 관측 범위가 다릅니다.

## 데이터와 방법론

- [`docs/data`](docs/data)에는 Data360 원자료의 모든 행과 필드를 열 배열과 값 배열 구조의 JSON으로 저장했습니다. `manifest.json`은 검색 URL, 데이터 수집일, 검증용 해시와 수록 범위를 보존합니다. `world-bank-areas.json`은 경제권과 집계 코드 구분에 사용한 세계은행 분류입니다.
- `WB_LPI-view.json`과 `WB_LPI_20-view.json`은 화면 조회에 필요한 열을 담은 경량 파일입니다. 저장한 원자료에서 `python3 scripts/collect.py --build-views`로 다시 생성할 수 있습니다.
- [`data/source`](data/source)에는 DataBank의 공식 설문형 LPI CSV ZIP, 두 Data360 지표 코드 목록과 2023년 보고서의 공식 순위·점수·신뢰구간 표를 보존합니다.
- LPI 2.0은 해상·항공·우편의 직결 상대 경제권 수와 처리시간을 측정합니다. 해상 환적, 항만 체류, 내륙국 회랑, 소비자 우편의 보조 지표를 함께 제공합니다. [세계은행 LPI 2.0 방법론](https://lpi.worldbank.org/en/about/methodology)
- 설문형 LPI는 통관, 인프라, 경쟁력 있는 국제운송 주선, 물류 서비스, 추적, 정시성의 평가를 1–5점으로 요약합니다. 종합점수는 주성분분석으로 결합합니다. [세계은행 데이터 카탈로그](https://datacatalog.worldbank.org/search/dataset/0038649/logistics-performance-index)
- 국제 LPI를 구성하는 2023년 설문의 핵심 문항은 4–9번입니다. [2022/2023년 설문지 PDF](https://lpi.worldbank.org/content/dam/sites/data/lpi/documents/LPI-2022-Survey.pdf) · [2018년 설문지 PDF](https://lpi.worldbank.org/content/dam/sites/data/lpi/documents/LPI-2018-Questionnaire.pdf) · [세계은행 자료실](https://lpi.worldbank.org/en/resources/lpi-publications)
- 두 자료는 2023년에도 각각 운송 관측과 설문으로 측정했습니다. 화물이나 선박 단위의 비공개 추적 입력은 세계은행 재현 패키지의 접근 범위 안내에서 확인할 수 있습니다. [자료 접근 범위](https://reproducibility.worldbank.org/catalog/514)

## 기초 분석

- 2024년 한국의 해상 직결 상대는 82개 경제권으로 관측 표본의 중앙값인 21개보다 많습니다. 한국의 해상 수입 컨테이너 체류시간 중앙값은 4.1일로, 경제권별 중앙값의 중앙값인 4.4일과 비교할 수 있습니다. 같은 해 싱가포르는 직결 상대 83개와 체류시간 중앙값 1.2일을 기록했습니다.
- 해상 수입 체류시간의 경제권별 중앙값을 다시 집계하면 2023년은 4.3일(162개), 2024년은 4.4일(163개)입니다. 두 해 모두 관측된 162개 경제권의 개별 변화 중앙값은 0.0일입니다.
- 한국의 2023년 설문형 LPI는 3.8점으로 공동 17위였습니다. 인프라 4.1점과 국제운송 주선 3.4점은 세부 지표에서 드러나는 차이입니다. [2023년 보고서 부록 1](https://lpi.worldbank.org/sites/default/files/2023-04/LPI_2023_report.pdf#page=46)

대시보드의 평균, 중앙값, 사분위수는 선택한 지표와 연도에서 공개값이 있는 경제권에 동일한 가중치를 부여해 계산합니다. 공개 집계치는 원자료 다운로드에 유지됩니다. 지표별 순위, 관측값 분포, 동일 경제권의 공개 연도 간 변화, 경제권 간 비교와 CSV 다운로드를 제공합니다.

세계 지도는 선택 지표의 관측값과 직전 공개 연도 대비 변화를 표시합니다. 같은 지표에서 색상 범위는 연도 간 동일하게 적용합니다. 지도는 현재 경계에 연결되는 경제권을 표시하며, 2007년 역사 코드 `YUG`의 값은 표와 CSV에 수록되어 있습니다. 지도 파일은 Natural Earth 1:50m 경계를 가공한 자료이며 `python3 scripts/build_map.py`로 생성할 수 있습니다. [Natural Earth 경계와 소국 점 자료](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-details/)

## 재현과 출처

`python3 scripts/collect.py` 또는 GitHub Actions의 **Snapshot World Bank LPI**를 실행하면 공개 데이터와 메타데이터를 다시 수집할 수 있습니다. 대시보드는 `python3 -m http.server --directory docs 8000`으로 실행합니다. 출처는 World Bank Logistics Performance Index 및 Logistics Performance Indicators 2.0입니다. Data360 자료는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)을 따릅니다.
