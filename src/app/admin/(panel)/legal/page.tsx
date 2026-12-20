import { saveLegal } from "@/app/admin/actions";
import { AdminForm, Field, LocalizedField } from "@/components/admin/form-kit";
import { PageHeader, Panel } from "@/components/admin/ui";
import { getRepository } from "@/lib/data";
import { DEFAULT_PRIVACY_POLICY } from "@/lib/data/defaults";

export const metadata = { title: "Правна информация" };

const TERMS_TOPICS = [
  "Как се прави и потвърждава резервация",
  "Цени, валута, какво е включено (напр. туристически данък), начин и срок на плащане",
  "Анулиране от госта: срокове и какво се възстановява",
  "Анулиране или промяна от домакина",
  "Настаняване и напускане, максимален брой гости, правила на дома",
  "Депозит и отговорност за щети",
  "Жалби и решаване на спорове",
  "Приложимо право",
];

export default async function LegalPage() {
  const { legal: l, property } = await getRepository().getSettings();

  return (
    <>
      <PageHeader
        title="Правна информация"
        description="Политика за поверителност, условия за резервация и данни за администратора на личните данни."
      />
      <div className="space-y-6">
        <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900" role="note">
          Текстовете тук са шаблон и не са правен съвет. Преди публичното стартиране ги прегледайте с юрист и ги допълнете със своите
          данни, срокове за съхранение и условия. Списъкът с доставчици и разделът за бисквитки на страницата „Поверителност“ се
          генерират автоматично според реалните настройки на сайта.
        </p>

        <AdminForm action={saveLegal} submitLabel="Запази правната информация">
          <Panel title="Администратор на личните данни">
            <div className="space-y-4">
              <p className="text-sm text-ink-muted">
                Лицето или фирмата, които отговарят за данните на гостите. Ако името е празно, на сайта се показва името на обекта
                („{property.name}“).
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Име / наименование на фирмата" name="controllerName" defaultValue={l.controllerName} maxLength={200} />
                <Field label="Адрес (седалище)" name="controllerAddress" defaultValue={l.controllerAddress} maxLength={300} />
                <Field label="ЕИК / БУЛСТАТ / рег. №" name="controllerRegistration" defaultValue={l.controllerRegistration} maxLength={50} />
                <Field label="ДДС номер (ако има)" name="controllerVat" defaultValue={l.controllerVat} maxLength={50} />
                <Field
                  label="Имейл за въпроси относно личните данни"
                  name="privacyEmail"
                  type="email"
                  defaultValue={l.privacyEmail}
                  maxLength={254}
                  placeholder={property.contactEmail}
                />
                <Field label="Дата на последна промяна" name="updatedOn" type="date" defaultValue={l.updatedOn} />
              </div>
            </div>
          </Panel>

          <Panel title="Политика за поверителност">
            <div className="space-y-4">
              <p className="text-sm text-ink-muted">
                Форматиране: празен ред = нов абзац, ред започващ с „## “ = заглавие, ред започващ с „- “ = точка от списък.
              </p>
              <LocalizedField label="Текст на политиката" name="privacyPolicy" value={l.privacyPolicy} multiline rows={18} maxLength={30000} />
              <details className="text-sm">
                <summary className="cursor-pointer text-sea-700">Покажи първоначалния шаблон (за копиране)</summary>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <textarea readOnly rows={14} className="input text-xs" defaultValue={DEFAULT_PRIVACY_POLICY.bg} aria-label="Шаблон (bg)" />
                  <textarea readOnly rows={14} className="input text-xs" defaultValue={DEFAULT_PRIVACY_POLICY.en} aria-label="Шаблон (en)" />
                </div>
              </details>
            </div>
          </Panel>

          <Panel title="Условия за резервация">
            <div className="space-y-4">
              <p className="text-sm text-ink-muted">
                Докато полето е празно, страницата „Условия за резервация“ не се показва. Когато попълните условията, гостите ще трябва да
                ги приемат при резервация. Същото форматиране като по-горе.
              </p>
              <details className="text-sm" open={!l.terms.bg}>
                <summary className="cursor-pointer text-sea-700">Какво обикновено съдържат условията</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                  {TERMS_TOPICS.map((topic) => <li key={topic}>{topic}</li>)}
                </ul>
              </details>
              <LocalizedField label="Текст на условията" name="terms" value={l.terms} multiline rows={14} maxLength={30000} />
            </div>
          </Panel>
        </AdminForm>
      </div>
    </>
  );
}
