#!/bin/bash
# YSナビの翻訳を使えるようにする（Cloud Shellで1回だけ実行）
#   1) Cloud Translation API を有効にする
#   2) AN-KAN（Cloud Run）のサービスアカウントに「翻訳を使う権限」を付ける
set -e
PROJECT=$(gcloud projects list --filter="projectNumber=47228502594" --format="value(projectId)")
echo "プロジェクト: $PROJECT"
gcloud config set project "$PROJECT" >/dev/null 2>&1
echo "1/2 翻訳APIを有効にしています…"
gcloud services enable translate.googleapis.com --project="$PROJECT"
SA=$(gcloud run services describe an-kan --region=asia-southeast1 --project="$PROJECT" --format="value(spec.template.spec.serviceAccountName)")
[ -z "$SA" ] && SA="47228502594-compute@developer.gserviceaccount.com"
echo "2/2 権限を付けています（$SA）…"
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA" --role="roles/cloudtranslate.user" --condition=None --quiet >/dev/null
echo "できました。YSナビの翻訳が使えます（反映まで1〜2分かかることがあります）"
