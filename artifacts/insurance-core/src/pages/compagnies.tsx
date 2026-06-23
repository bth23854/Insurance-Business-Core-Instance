import { motion } from "framer-motion";
import { useGetCompanies } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Globe, MapPin, Mail, Phone, CheckCircle2 } from "lucide-react";

export default function Compagnies() {
  const { data: companies = [], isLoading } = useGetCompanies();

  return (
    <div className="min-h-screen bg-background">
      <section className="bg-gradient-to-br from-primary/8 via-background to-blue-50/30 py-16 border-b">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-primary/10 p-3 rounded-2xl"><Building2 className="w-7 h-7 text-primary" /></div>
              <div>
                <h1 className="text-4xl font-bold">Annuaire des Compagnies</h1>
                <p className="text-muted-foreground mt-1">Les principaux acteurs du marché de l'assurance au Cameroun.</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-2xl mt-2 text-sm">
              Les compagnies référencées sur InsuranceCore sont agréées par la Direction des Assurances du Cameroun et opèrent dans le cadre de la réglementation CIMA (Conférence Interafricaine des Marchés d'Assurances).
              Pour inscrire votre compagnie, <a href="/inscription" className="text-primary hover:underline font-medium">créez un compte compagnie</a>.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-52 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company, i) => (
              <motion.div key={company.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card className="h-full hover:shadow-lg hover:border-primary/30 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/10 p-2.5 rounded-xl shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-base">{company.nom}</CardTitle>
                        <div className="flex items-center gap-1.5 mt-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                          <span className="text-xs text-green-600 font-medium">Agréée CIMA</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {company.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{company.description}</p>
                    )}
                    {company.adresse && (
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary/60" /><span>{company.adresse}{company.ville ? `, ${company.ville}` : ""}</span>
                      </div>
                    )}
                    {company.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-3.5 h-3.5 shrink-0 text-primary/60" />
                        <a href={`mailto:${company.email}`} className="text-primary hover:underline truncate">{company.email}</a>
                      </div>
                    )}
                    {company.telephone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-3.5 h-3.5 shrink-0 text-primary/60" /><span>{company.telephone}</span>
                      </div>
                    )}
                    {company.siteWeb && (
                      <div className="flex items-center gap-2 text-sm">
                        <Globe className="w-3.5 h-3.5 shrink-0 text-primary/60" />
                        <a href={company.siteWeb} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">{company.siteWeb.replace(/^https?:\/\//, "")}</a>
                      </div>
                    )}
                    <div className="pt-2 border-t border-border">
                      <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">{company.categorie}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
